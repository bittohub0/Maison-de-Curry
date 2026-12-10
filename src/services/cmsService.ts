import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  updateDoc,
  DocumentSnapshot,
} from 'firebase/firestore';
import { MENU_CATEGORIES, MENU_ITEMS } from '../data/menuData';
import { RESTAURANT_EVENTS, PRIVATE_DINING_SPACES } from '../data/eventsData';
import { GALLERY_ITEMS } from '../data/galleryData';
import { RESTAURANT_INFO } from '../data/restaurantInfo';
import {
  AuditLogRecord,
  EnquiryStatus,
  GalleryItem,
  GuestEnquiryRecord,
  MenuCategory,
  MenuItem,
  PrivateDiningSpace,
  ReservationStatus,
  RestaurantEvent,
  SiteSettingsRecord,
  TableReservationRecord,
  VerifiedReviewEntry,
} from '../types/restaurant';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from './firebaseClient';

function toIso(val: unknown): string | undefined {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return undefined;
}

export function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

// -----------------------------------------------------------------------------
// Audit Logging (Append-Only)
// -----------------------------------------------------------------------------
export async function logAdminAction(
  action: string,
  collectionName: string,
  summary: string,
  documentId?: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const logId = generateDocId('log');
  try {
    await setDoc(doc(db, 'auditLogs', logId), {
      actorUid: user.uid,
      actorEmail: (user.email || 'unknown').slice(0, 200),
      action: action.slice(0, 120),
      collectionName: collectionName.slice(0, 80),
      documentId: (documentId || '').slice(0, 128),
      summary: summary.slice(0, 500),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `auditLogs/${logId}`);
  }
}

export async function fetchAuditLogs(maxItems = 25): Promise<AuditLogRecord[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'), limit(maxItems))
    );
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        actorUid: data.actorUid,
        actorEmail: data.actorEmail,
        action: data.action,
        collectionName: data.collectionName,
        documentId: data.documentId,
        summary: data.summary,
        createdAt: toIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'auditLogs');
  }
}

// -----------------------------------------------------------------------------
// Dashboard KPI Overview (uses server aggregation counts)
// -----------------------------------------------------------------------------
export interface DashboardMetrics {
  totalDishes: number;
  publishedDishes: number;
  publishedEvents: number;
  pendingEnquiries: number;
  pendingReservations: number;
  galleryCount: number;
}

export async function fetchDashboardMetrics(): Promise<DashboardMetrics> {
  try {
    const [dishesSnap, eventsSnap, enquiriesSnap, reservationsSnap, gallerySnap] = await Promise.all([
      getCountFromServer(collection(db, 'menuItems')),
      getCountFromServer(collection(db, 'events')),
      getDocs(query(collection(db, 'enquiries'), limit(100))),
      getDocs(query(collection(db, 'reservations'), limit(100))),
      getCountFromServer(collection(db, 'gallery')),
    ]);
    const allDishes = await getDocs(query(collection(db, 'menuItems'), limit(100)));
    const allEvents = await getDocs(query(collection(db, 'events'), limit(50)));

    const publishedDishes = allDishes.docs.filter((d) => d.data().published === true).length;
    const publishedEvents = allEvents.docs.filter((d) => d.data().published === true).length;
    const pendingEnquiries = enquiriesSnap.docs.filter(
      (d) => d.data().status === 'pending'
    ).length;
    const pendingReservations = reservationsSnap.docs.filter(
      (d) => d.data().status === 'pending'
    ).length;

    return {
      totalDishes: dishesSnap.data().count,
      publishedDishes,
      publishedEvents,
      pendingEnquiries,
      pendingReservations,
      galleryCount: gallerySnap.data().count,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'dashboard');
  }
}

// -----------------------------------------------------------------------------
// Menu Categories & Menu Items CRUD
// -----------------------------------------------------------------------------
export async function adminListMenuCategories(): Promise<MenuCategory[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'menuCategories'), orderBy('displayOrder', 'asc'), limit(100))
    );
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: data.name,
        label: data.name,
        slug: data.slug,
        subtitle: data.description || '',
        description: data.description || '',
        displayOrder: Number(data.displayOrder || 0),
        published: Boolean(data.published),
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'menuCategories');
  }
}

export async function adminSaveMenuCategory(
  category: Omit<MenuCategory, 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const id = category.id || generateDocId('cat');
  const payload = {
    name: (category.name || category.label).trim().slice(0, 80),
    slug: slugify(category.slug || category.name || category.label),
    description: (category.description ?? category.subtitle ?? '').trim().slice(0, 400),
    displayOrder: Number(category.displayOrder || 0),
    published: Boolean(category.published),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'menuCategories', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
      await logAdminAction('CREATE_CATEGORY', 'menuCategories', `Created category "${payload.name}"`, id);
    } else {
      await updateDoc(doc(db, 'menuCategories', id), payload);
      await logAdminAction('UPDATE_CATEGORY', 'menuCategories', `Updated category "${payload.name}"`, id);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `menuCategories/${id}`);
  }
}

export async function adminDeleteMenuCategory(id: string, name: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'menuCategories', id));
    await logAdminAction('DELETE_CATEGORY', 'menuCategories', `Deleted category "${name}"`, id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `menuCategories/${id}`);
  }
}

export async function adminListMenuItems(): Promise<MenuItem[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'menuItems'), orderBy('displayOrder', 'asc'), limit(150))
    );
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: data.name,
        category: data.categoryId,
        categoryId: data.categoryId,
        description: data.description,
        priceAed: data.price ?? null,
        currency: data.currency || 'AED',
        priceNote:
          data.priceNote ||
          (data.price !== null && data.price !== undefined
            ? `${data.price} ${data.currency || 'AED'}`
            : 'Price verified at venue'),
        dietary: data.dietaryLabels || [],
        allergens: data.allergens || [],
        available: data.available !== false,
        featured: Boolean(data.featured),
        published: Boolean(data.published),
        displayOrder: Number(data.displayOrder || 0),
        image: data.imageUrl || undefined,
        imageUrl: data.imageUrl || undefined,
        modelUrl: data.modelUrl || undefined,
        isPriceVerified: data.price !== null && data.price !== undefined,
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'menuItems');
  }
}

export async function adminSaveMenuItem(
  item: Omit<MenuItem, 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const id = item.id || generateDocId('dish');
  const priceNum =
    item.priceAed !== null && item.priceAed !== undefined && !Number.isNaN(Number(item.priceAed))
      ? Number(item.priceAed)
      : null;

  const payload = {
    name: item.name.trim().slice(0, 120),
    description: item.description.trim().slice(0, 600),
    categoryId: (item.categoryId || item.category).trim().slice(0, 128),
    price: priceNum,
    currency: (item.currency || 'AED').slice(0, 6),
    priceNote: (
      item.priceNote ||
      (priceNum !== null ? `${priceNum} AED` : 'Price verified at venue')
    ).slice(0, 120),
    imageUrl: (item.imageUrl || item.image || '').slice(0, 1000),
    modelUrl: (item.modelUrl || '').slice(0, 1000),
    dietaryLabels: (item.dietary || []).slice(0, 10),
    allergens: (item.allergens || []).slice(0, 10),
    available: item.available !== false,
    featured: Boolean(item.featured),
    published: item.published !== false,
    displayOrder: Number(item.displayOrder || 0),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'menuItems', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
      await logAdminAction('CREATE_MENU_ITEM', 'menuItems', `Created dish "${payload.name}"`, id);
    } else {
      await updateDoc(doc(db, 'menuItems', id), payload);
      await logAdminAction('UPDATE_MENU_ITEM', 'menuItems', `Updated dish "${payload.name}"`, id);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `menuItems/${id}`);
  }
}

export async function adminDeleteMenuItem(id: string, name: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'menuItems', id));
    await logAdminAction('DELETE_MENU_ITEM', 'menuItems', `Deleted dish "${name}"`, id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `menuItems/${id}`);
  }
}

// -----------------------------------------------------------------------------
// Events CRUD
// -----------------------------------------------------------------------------
export async function adminListEvents(): Promise<RestaurantEvent[]> {
  try {
    const snap = await getDocs(query(collection(db, 'events'), limit(100)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        slug: data.slug,
        title: data.title,
        subtitle: data.subtitle || '',
        scheduleLabel: data.scheduleLabel || '',
        startDateIso: data.startDate || undefined,
        endDateIso: data.endDate || undefined,
        status: data.status,
        description: data.description,
        highlights: data.highlights || [],
        packageInfo: data.packageInfo || '',
        bookingUrl: data.bookingUrl || '',
        image: data.imageUrl || undefined,
        imageUrl: data.imageUrl || undefined,
        bookingRequired: Boolean(data.bookingUrl),
        pricingNote: data.packageInfo || 'Details confirmed at venue',
        isVerified: true,
        published: Boolean(data.published),
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'events');
  }
}

export async function adminSaveEvent(
  ev: Omit<RestaurantEvent, 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const id = ev.id || generateDocId('evt');
  const payload = {
    title: ev.title.trim().slice(0, 140),
    slug: slugify(ev.slug || ev.title),
    subtitle: (ev.subtitle || '').trim().slice(0, 120),
    description: ev.description.trim().slice(0, 2000),
    imageUrl: (ev.imageUrl || ev.image || '').slice(0, 1000),
    scheduleLabel: (ev.scheduleLabel || '').trim().slice(0, 160),
    startDate: (ev.startDateIso || '').slice(0, 40),
    endDate: (ev.endDateIso || '').slice(0, 40),
    status: ev.status,
    packageInfo: (ev.packageInfo || ev.pricingNote || '').trim().slice(0, 1000),
    highlights: (ev.highlights || []).slice(0, 12),
    bookingUrl: (ev.bookingUrl || '').trim().slice(0, 1000),
    published: ev.published !== false,
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'events', id), { ...payload, createdAt: serverTimestamp() });
      await logAdminAction('CREATE_EVENT', 'events', `Created event "${payload.title}"`, id);
    } else {
      await updateDoc(doc(db, 'events', id), payload);
      await logAdminAction('UPDATE_EVENT', 'events', `Updated event "${payload.title}"`, id);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `events/${id}`);
  }
}

export async function adminDeleteEvent(id: string, title: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'events', id));
    await logAdminAction('DELETE_EVENT', 'events', `Deleted event "${title}"`, id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `events/${id}`);
  }
}

// -----------------------------------------------------------------------------
// Gallery CRUD
// -----------------------------------------------------------------------------
export async function adminListGallery(): Promise<GalleryItem[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'gallery'), orderBy('displayOrder', 'asc'), limit(120))
    );
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: data.title,
        category: data.category,
        caption: data.caption || '',
        altText: data.altText || data.title,
        image: data.imageUrl,
        imageUrl: data.imageUrl,
        storagePath: data.storagePath || '',
        displayOrder: Number(data.displayOrder || 0),
        featured: Boolean(data.featured),
        published: Boolean(data.published),
        aspect: 'landscape',
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'gallery');
  }
}

export async function adminSaveGalleryItem(
  item: Omit<GalleryItem, 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const id = item.id || generateDocId('gal');
  const payload = {
    title: item.title.trim().slice(0, 120),
    imageUrl: (item.imageUrl || item.image || '').slice(0, 1000),
    storagePath: (item.storagePath || '').slice(0, 500),
    caption: (item.caption || '').trim().slice(0, 400),
    category: item.category,
    altText: (item.altText || item.title).trim().slice(0, 200),
    displayOrder: Number(item.displayOrder || 0),
    featured: Boolean(item.featured),
    published: item.published !== false,
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'gallery', id), { ...payload, createdAt: serverTimestamp() });
      await logAdminAction('CREATE_GALLERY', 'gallery', `Added gallery image "${payload.title}"`, id);
    } else {
      await updateDoc(doc(db, 'gallery', id), payload);
      await logAdminAction('UPDATE_GALLERY', 'gallery', `Updated gallery image "${payload.title}"`, id);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `gallery/${id}`);
  }
}

export async function adminDeleteGalleryItem(id: string, title: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'gallery', id));
    await logAdminAction('DELETE_GALLERY', 'gallery', `Removed gallery image "${title}"`, id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gallery/${id}`);
  }
}

// -----------------------------------------------------------------------------
// Private Dining CRUD
// -----------------------------------------------------------------------------
export async function adminListPrivateDining(): Promise<PrivateDiningSpace[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'privateDining'), orderBy('displayOrder', 'asc'), limit(50))
    );
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: data.name,
        setting: data.setting,
        capacity: data.capacity ?? null,
        capacityLabel: data.capacityLabel,
        isCapacityVerified: Boolean(data.isCapacityVerified),
        description: data.description,
        suitableOccasions: data.suitableOccasions || [],
        facilities: data.facilities || [],
        facilitiesNote: (data.facilities || []).join(' · ') || 'Details confirmed on enquiry',
        image: data.imageUrl || undefined,
        imageUrl: data.imageUrl || undefined,
        published: Boolean(data.published),
        displayOrder: Number(data.displayOrder || 0),
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'privateDining');
  }
}

export async function adminSavePrivateDining(
  room: Omit<PrivateDiningSpace, 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const id = room.id || generateDocId('room');
  const capNum =
    room.capacity !== null && room.capacity !== undefined && !Number.isNaN(Number(room.capacity))
      ? Number(room.capacity)
      : null;

  const payload = {
    name: room.name.trim().slice(0, 120),
    setting: room.setting,
    description: room.description.trim().slice(0, 1200),
    imageUrl: (room.imageUrl || room.image || '').slice(0, 1000),
    capacity: capNum,
    capacityLabel: room.capacityLabel.trim().slice(0, 140),
    isCapacityVerified: Boolean(room.isCapacityVerified),
    facilities: (room.facilities || []).slice(0, 12),
    suitableOccasions: (room.suitableOccasions || []).slice(0, 12),
    published: room.published !== false,
    displayOrder: Number(room.displayOrder || 0),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'privateDining', id), { ...payload, createdAt: serverTimestamp() });
      await logAdminAction('CREATE_PRIVATE_DINING', 'privateDining', `Created room "${payload.name}"`, id);
    } else {
      await updateDoc(doc(db, 'privateDining', id), payload);
      await logAdminAction('UPDATE_PRIVATE_DINING', 'privateDining', `Updated room "${payload.name}"`, id);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `privateDining/${id}`);
  }
}

export async function adminDeletePrivateDining(id: string, name: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'privateDining', id));
    await logAdminAction('DELETE_PRIVATE_DINING', 'privateDining', `Deleted room "${name}"`, id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `privateDining/${id}`);
  }
}

// -----------------------------------------------------------------------------
// Enquiries Management (Paginated)
// -----------------------------------------------------------------------------
export async function adminListEnquiries(
  pageSize = 25,
  cursorDoc?: DocumentSnapshot | null
): Promise<{
  items: GuestEnquiryRecord[];
  lastDoc: DocumentSnapshot | null;
  hasMore: boolean;
}> {
  try {
    const q = cursorDoc
      ? query(
          collection(db, 'enquiries'),
          orderBy('createdAt', 'desc'),
          startAfter(cursorDoc),
          limit(pageSize + 1)
        )
      : query(
          collection(db, 'enquiries'),
          orderBy('createdAt', 'desc'),
          limit(pageSize + 1)
        );

    const snap = await getDocs(q);
    const hasMore = snap.docs.length > pageSize;
    const docs = snap.docs.slice(0, pageSize);

    return {
      items: docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: data.name,
          email: data.email,
          phone: data.phone || '',
          eventDate: data.eventDate || '',
          guestCount: data.guestCount ?? null,
          enquiryType: data.enquiryType,
          subject: data.subject || '',
          message: data.message,
          status: data.status,
          adminNotes: data.adminNotes || '',
          createdAt: toIso(data.createdAt),
          updatedAt: toIso(data.updatedAt),
        };
      }),
      lastDoc: docs.length > 0 ? docs[docs.length - 1] : null,
      hasMore,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'enquiries');
  }
}

export async function adminUpdateEnquiryStatus(
  id: string,
  status: EnquiryStatus,
  adminNotes: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'enquiries', id), {
      status,
      adminNotes: adminNotes.slice(0, 1500),
      updatedAt: serverTimestamp(),
    });
    await logAdminAction(
      'UPDATE_ENQUIRY',
      'enquiries',
      `Updated enquiry ${id} status to ${status}`,
      id
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `enquiries/${id}`);
  }
}

export async function adminDeleteEnquiry(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'enquiries', id));
    await logAdminAction('DELETE_ENQUIRY', 'enquiries', `Deleted enquiry ${id}`, id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `enquiries/${id}`);
  }
}

// -----------------------------------------------------------------------------
// Table Reservations Management
// -----------------------------------------------------------------------------
export async function adminListReservations(
  pageSize = 25,
  cursorDoc?: DocumentSnapshot | null
): Promise<{
  items: TableReservationRecord[];
  lastDoc: DocumentSnapshot | null;
  hasMore: boolean;
}> {
  try {
    const q = cursorDoc
      ? query(
          collection(db, 'reservations'),
          orderBy('createdAt', 'desc'),
          startAfter(cursorDoc),
          limit(pageSize + 1)
        )
      : query(
          collection(db, 'reservations'),
          orderBy('createdAt', 'desc'),
          limit(pageSize + 1)
        );

    const snap = await getDocs(q);
    const hasMore = snap.docs.length > pageSize;
    const docs = snap.docs.slice(0, pageSize);

    return {
      items: docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          bookingReference: data.bookingReference || d.id,
          guestName: data.guestName || '',
          guestEmail: data.guestEmail || '',
          guestPhone: data.guestPhone || '',
          partySize: data.partySize || '2',
          seating: data.seating || '',
          timeSlot: data.timeSlot || '',
          preferredDate: data.preferredDate || '',
          specialNotes: data.specialNotes || '',
          status: (data.status as ReservationStatus) || 'pending',
          adminNotes: data.adminNotes || '',
          createdAt: toIso(data.createdAt),
          updatedAt: toIso(data.updatedAt),
        };
      }),
      lastDoc: docs.length > 0 ? docs[docs.length - 1] : null,
      hasMore,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reservations');
  }
}

export async function adminUpdateReservationStatus(
  id: string,
  status: ReservationStatus,
  adminNotes: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'reservations', id), {
      status,
      adminNotes: adminNotes.slice(0, 1500),
      updatedAt: serverTimestamp(),
    });
    await logAdminAction(
      'UPDATE_RESERVATION',
      'reservations',
      `Updated reservation ${id} status to ${status}`,
      id
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reservations/${id}`);
  }
}

export async function adminDeleteReservation(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'reservations', id));
    await logAdminAction('DELETE_RESERVATION', 'reservations', `Deleted reservation ${id}`, id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `reservations/${id}`);
  }
}

// -----------------------------------------------------------------------------
// Testimonials Management
// -----------------------------------------------------------------------------
export async function adminListTestimonials(): Promise<VerifiedReviewEntry[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'testimonials'), orderBy('createdAt', 'desc'), limit(100))
    );
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        author: data.displayName,
        source: data.source,
        sourceUrl: data.sourceUrl || '',
        dateLabel: toIso(data.createdAt)?.slice(0, 10) || '',
        rating: Number(data.rating || 5),
        highlight: data.reviewText,
        approved: Boolean(data.approved),
        isVerifiedVerbatim: true,
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'testimonials');
  }
}

export async function adminSaveTestimonial(
  review: Omit<VerifiedReviewEntry, 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const id = review.id || generateDocId('rev');
  const payload = {
    displayName: review.author.trim().slice(0, 100),
    reviewText: review.highlight.trim().slice(0, 1500),
    rating: Math.min(5, Math.max(1, Number(review.rating || 5))),
    source: review.source.trim().slice(0, 100),
    sourceUrl: (review.sourceUrl || '').trim().slice(0, 1000),
    approved: Boolean(review.approved),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'testimonials', id), { ...payload, createdAt: serverTimestamp() });
      await logAdminAction('CREATE_TESTIMONIAL', 'testimonials', `Added testimonial from ${payload.displayName}`, id);
    } else {
      await updateDoc(doc(db, 'testimonials', id), payload);
      await logAdminAction('UPDATE_TESTIMONIAL', 'testimonials', `Updated testimonial ${id} (approved=${payload.approved})`, id);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `testimonials/${id}`);
  }
}

export async function adminDeleteTestimonial(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'testimonials', id));
    await logAdminAction('DELETE_TESTIMONIAL', 'testimonials', `Deleted testimonial ${id}`, id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `testimonials/${id}`);
  }
}

// -----------------------------------------------------------------------------
// Site Settings Management
// -----------------------------------------------------------------------------
export const DEFAULT_SITE_SETTINGS: SiteSettingsRecord = {
  id: 'main',
  brandName: RESTAURANT_INFO.brandName,
  tagline: RESTAURANT_INFO.tagline,
  address: RESTAURANT_INFO.location.fullAddress,
  phone: RESTAURANT_INFO.contact.phoneDisplay,
  whatsappNumber: RESTAURANT_INFO.contact.whatsappDisplay,
  email: RESTAURANT_INFO.contact.email,
  hoursWeekday: '12:00 PM – 2:00 AM',
  hoursWeekend: '12:00 PM – 3:00 AM',
  instagramUrl: RESTAURANT_INFO.social.instagramUrl,
  reservationUrl: '/reservations',
  footerNote: RESTAURANT_INFO.heroSubtitle,
  privacyPolicyNotice:
    'Maison de Curry collects enquiry details solely to respond to dining, private event, and hospitality requests. Guest information is isolated to authorized restaurant administrators.',
  termsNotice:
    'Menu selections, seasonal availability, and AED pricing are subject to verification at Maison de Curry, Level 2, Souk Al Bahar, Downtown Dubai.',
  ownerApproved: true,
};

export async function adminSaveSiteSettings(settings: SiteSettingsRecord): Promise<void> {
  const payload = {
    brandName: settings.brandName.trim().slice(0, 120),
    tagline: settings.tagline.trim().slice(0, 160),
    address: settings.address.trim().slice(0, 300),
    phone: settings.phone.trim().slice(0, 40),
    whatsappNumber: settings.whatsappNumber.trim().slice(0, 40),
    email: settings.email.trim().slice(0, 200),
    hoursWeekday: settings.hoursWeekday.trim().slice(0, 120),
    hoursWeekend: settings.hoursWeekend.trim().slice(0, 120),
    instagramUrl: settings.instagramUrl.trim().slice(0, 500),
    reservationUrl: settings.reservationUrl.trim().slice(0, 500),
    footerNote: settings.footerNote.trim().slice(0, 400),
    privacyPolicyNotice: settings.privacyPolicyNotice.trim().slice(0, 4000),
    termsNotice: settings.termsNotice.trim().slice(0, 4000),
    ownerApproved: Boolean(settings.ownerApproved),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'siteSettings', 'main'), payload);
    await logAdminAction('UPDATE_SITE_SETTINGS', 'siteSettings', 'Updated global restaurant & legal settings', 'main');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteSettings/main');
  }
}

// -----------------------------------------------------------------------------
// Explicit One-Time Admin Seed of Verified Part 1 Baseline
// -----------------------------------------------------------------------------
export async function seedVerifiedBaselineToFirestore(): Promise<number> {
  let count = 0;
  try {
    await setDoc(doc(db, 'siteSettings', 'main'), {
      ...DEFAULT_SITE_SETTINGS,
      updatedAt: serverTimestamp(),
    });
    count++;

    for (let i = 0; i < MENU_CATEGORIES.length; i++) {
      const cat = MENU_CATEGORIES[i];
      await setDoc(doc(db, 'menuCategories', cat.id), {
        name: cat.label,
        slug: cat.id,
        description: cat.subtitle,
        displayOrder: i + 1,
        published: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      count++;
    }

    for (let i = 0; i < MENU_ITEMS.length; i++) {
      const item = MENU_ITEMS[i];
      await setDoc(doc(db, 'menuItems', item.id), {
        name: item.name,
        description: item.description,
        categoryId: item.category,
        price: item.priceAed,
        currency: 'AED',
        priceNote: item.priceNote,
        imageUrl: item.image || '',
        modelUrl: item.modelUrl || '',
        dietaryLabels: item.dietary,
        allergens: [],
        available: true,
        featured: item.featured,
        published: true,
        displayOrder: i + 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      count++;
    }

    for (const ev of RESTAURANT_EVENTS) {
      await setDoc(doc(db, 'events', ev.id), {
        title: ev.title,
        slug: ev.slug,
        subtitle: ev.subtitle,
        description: ev.description,
        imageUrl: ev.image || '',
        scheduleLabel: ev.scheduleLabel,
        startDate: ev.startDateIso || '',
        endDate: ev.endDateIso || '',
        status: ev.status,
        packageInfo: ev.pricingNote,
        highlights: ev.highlights,
        bookingUrl: '',
        published: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      count++;
    }

    for (let i = 0; i < GALLERY_ITEMS.length; i++) {
      const gal = GALLERY_ITEMS[i];
      await setDoc(doc(db, 'gallery', gal.id), {
        title: gal.title,
        imageUrl: gal.image || '',
        storagePath: '',
        caption: gal.caption,
        category: gal.category,
        altText: gal.title,
        displayOrder: i + 1,
        featured: i < 3,
        published: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      count++;
    }

    for (let i = 0; i < PRIVATE_DINING_SPACES.length; i++) {
      const room = PRIVATE_DINING_SPACES[i];
      await setDoc(doc(db, 'privateDining', room.id), {
        name: room.name,
        setting: room.setting,
        description: room.description,
        imageUrl: room.image || '',
        capacity: null,
        capacityLabel: room.capacityLabel,
        isCapacityVerified: room.isCapacityVerified,
        facilities: [room.facilitiesNote],
        suitableOccasions: room.suitableOccasions,
        published: true,
        displayOrder: i + 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      count++;
    }

    await logAdminAction(
      'SEED_BASELINE',
      'siteSettings',
      `Initialized ${count} verified baseline records into Firestore`,
      'main'
    );

    return count;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seedBaseline');
  }
}
