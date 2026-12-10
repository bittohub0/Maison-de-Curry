import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { RESTAURANT_EVENTS, PRIVATE_DINING_SPACES } from '../data/eventsData';
import { GALLERY_ITEMS } from '../data/galleryData';
import { MENU_CATEGORIES, MENU_ITEMS } from '../data/menuData';
import { RESTAURANT_INFO } from '../data/restaurantInfo';
import { REVIEW_SOURCE_SUMMARIES, VERIFIED_REVIEWS } from '../data/reviewsData';
import {
  ContactFormPayload,
  GalleryItem,
  MenuCategory,
  MenuItem,
  PrivateDiningEnquiryPayload,
  PrivateDiningSpace,
  ReservationSubmissionResult,
  RestaurantEvent,
  ReviewSourceSummary,
  ServiceSubmissionResult,
  SiteSettingsRecord,
  TableReservationPayload,
  VerifiedReviewEntry,
} from '../types/restaurant';
import { DEFAULT_SITE_SETTINGS, generateDocId } from './cmsService';
import { OperationType, db, handleFirestoreError } from './firebaseClient';

export interface MenuCatalogResponse {
  categories: MenuCategory[];
  items: MenuItem[];
  source: 'firestore' | 'local_verified_seed';
}

export async function fetchMenuCatalog(): Promise<MenuCatalogResponse> {
  try {
    const [catSnap, itemSnap] = await Promise.all([
      getDocs(
        query(
          collection(db, 'menuCategories'),
          where('published', '==', true),
          limit(50)
        )
      ),
      getDocs(
        query(
          collection(db, 'menuItems'),
          where('published', '==', true),
          limit(150)
        )
      ),
    ]);

    if (!catSnap.empty || !itemSnap.empty) {
      const categories: MenuCategory[] = catSnap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: data.name,
            label: data.name,
            slug: data.slug,
            subtitle: data.description || '',
            description: data.description || '',
            displayOrder: Number(data.displayOrder || 0),
            published: true,
          };
        })
        .sort((a, b) => a.displayOrder - b.displayOrder);

      const items: MenuItem[] = itemSnap.docs
        .map((d) => {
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
            published: true,
            displayOrder: Number(data.displayOrder || 0),
            image: data.imageUrl || undefined,
            imageUrl: data.imageUrl || undefined,
            modelUrl: data.modelUrl || undefined,
            isPriceVerified: data.price !== null && data.price !== undefined,
          };
        })
        .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

      return {
        categories: categories.length > 0 ? categories : MENU_CATEGORIES.map((c, idx) => ({
          ...c,
          slug: c.id,
          displayOrder: idx + 1,
          published: true,
        })),
        items,
        source: 'firestore',
      };
    }
  } catch (err) {
    console.warn('Falling back to verified local menu seed:', err);
  }

  return {
    categories: MENU_CATEGORIES.map((c, idx) => ({
      ...c,
      slug: c.id,
      displayOrder: idx + 1,
      published: true,
    })),
    items: MENU_ITEMS,
    source: 'local_verified_seed',
  };
}

export function classifyEventsByDate(events: RestaurantEvent[], now: Date = new Date()) {
  const recurring: RestaurantEvent[] = [];
  const upcoming: RestaurantEvent[] = [];
  const past: RestaurantEvent[] = [];
  const templates: RestaurantEvent[] = [];

  for (const ev of events) {
    if (ev.status === 'recurring') {
      recurring.push(ev);
      continue;
    }
    if (ev.status === 'template') {
      templates.push(ev);
      continue;
    }
    if (ev.endDateIso) {
      const end = new Date(ev.endDateIso);
      if (!Number.isNaN(end.getTime()) && end.getTime() < now.getTime()) {
        past.push({ ...ev, status: 'past' });
      } else {
        upcoming.push({ ...ev, status: 'upcoming' });
      }
    } else if (ev.status === 'past') {
      past.push(ev);
    } else {
      upcoming.push(ev);
    }
  }

  return { recurring, upcoming, past, templates };
}

export async function fetchEvents(): Promise<{
  recurring: RestaurantEvent[];
  upcoming: RestaurantEvent[];
  past: RestaurantEvent[];
  templates: RestaurantEvent[];
  all: RestaurantEvent[];
}> {
  try {
    const snap = await getDocs(
      query(collection(db, 'events'), where('published', '==', true), limit(50))
    );
    if (!snap.empty) {
      const events: RestaurantEvent[] = snap.docs.map((d) => {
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
          published: true,
        };
      });
      return {
        ...classifyEventsByDate(events),
        all: events,
      };
    }
  } catch (err) {
    console.warn('Falling back to verified local events seed:', err);
  }

  return {
    ...classifyEventsByDate(RESTAURANT_EVENTS),
    all: RESTAURANT_EVENTS,
  };
}

export async function fetchGalleryItems(): Promise<GalleryItem[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'gallery'), where('published', '==', true), limit(100))
    );
    if (!snap.empty) {
      return snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: data.title,
            category: data.category,
            caption: data.caption || '',
            altText: data.altText || data.title,
            image: data.imageUrl,
            imageUrl: data.imageUrl,
            displayOrder: Number(data.displayOrder || 0),
            featured: Boolean(data.featured),
            published: true,
            aspect: 'landscape' as const,
          };
        })
        .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
    }
  } catch (err) {
    console.warn('Falling back to verified local gallery seed:', err);
  }
  return GALLERY_ITEMS;
}

export async function fetchPrivateDiningSpaces(): Promise<PrivateDiningSpace[]> {
  try {
    const snap = await getDocs(
      query(
        collection(db, 'privateDining'),
        where('published', '==', true),
        limit(30)
      )
    );
    if (!snap.empty) {
      return snap.docs
        .map((d) => {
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
            facilitiesNote:
              (data.facilities || []).join(' · ') || 'Details confirmed on enquiry',
            image: data.imageUrl || undefined,
            imageUrl: data.imageUrl || undefined,
            published: true,
            displayOrder: Number(data.displayOrder || 0),
          };
        })
        .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
    }
  } catch (err) {
    console.warn('Falling back to verified local private dining seed:', err);
  }
  return PRIVATE_DINING_SPACES;
}

export async function fetchReviewsOverview(): Promise<{
  summaries: ReviewSourceSummary[];
  entries: VerifiedReviewEntry[];
}> {
  try {
    const snap = await getDocs(
      query(
        collection(db, 'testimonials'),
        where('approved', '==', true),
        orderBy('createdAt', 'desc'),
        limit(40)
      )
    );
    if (!snap.empty) {
      const entries: VerifiedReviewEntry[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          author: data.displayName,
          source: data.source,
          sourceUrl: data.sourceUrl || undefined,
          dateLabel: data.createdAt?.toDate ? data.createdAt.toDate().toISOString().slice(0, 10) : '',
          rating: Number(data.rating || 5),
          highlight: data.reviewText,
          approved: true,
          isVerifiedVerbatim: true,
        };
      });
      return {
        summaries: REVIEW_SOURCE_SUMMARIES,
        entries,
      };
    }
  } catch (err) {
    console.warn('Using aggregated review summaries only:', err);
  }
  return {
    summaries: REVIEW_SOURCE_SUMMARIES,
    entries: VERIFIED_REVIEWS,
  };
}

export async function fetchSiteSettings(): Promise<SiteSettingsRecord> {
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'main'));
    if (snap.exists()) {
      const data = snap.data();
      return {
        ...DEFAULT_SITE_SETTINGS,
        ...data,
        id: snap.id,
      };
    }
  } catch (err) {
    console.warn('Using verified default site settings:', err);
  }
  return DEFAULT_SITE_SETTINGS;
}

async function runServerValidationGate(payload: Record<string, unknown>): Promise<{
  ok: boolean;
  error?: string;
  sanitized?: Record<string, unknown>;
}> {
  try {
    const resp = await fetch('/api/enquiries/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (resp.status === 404) {
      // Static hosting without Express API: allow Firestore rules to enforce validation
      return { ok: true };
    }
    const json = await resp.json();
    if (!resp.ok) {
      return { ok: false, error: json.error || 'Submission rejected by server validation.' };
    }
    return { ok: true, sanitized: json.sanitized };
  } catch {
    // Network fallback if Express server is not running in static deployment
    return { ok: true };
  }
}

export async function submitPrivateDiningEnquiry(
  payload: PrivateDiningEnquiryPayload
): Promise<ServiceSubmissionResult> {
  const gate = await runServerValidationGate({
    ...payload,
    enquiryType: 'private-dining',
    subject: payload.eventType,
  });

  if (!gate.ok) {
    throw new Error(gate.error || 'Enquiry validation failed.');
  }

  const enquiryId = generateDocId('enq');
  const whatsappText = encodeURIComponent(
    `Private Dining Enquiry (${enquiryId})\nName: ${payload.name}\nDate: ${payload.eventDate}\nGuests: ${payload.guestCount}\nOccasion: ${payload.eventType}\nEmail: ${payload.email}\nPhone: ${payload.phone}\nNotes: ${payload.message}`
  );

  try {
    await setDoc(doc(db, 'enquiries', enquiryId), {
      name: payload.name.trim().slice(0, 120),
      email: payload.email.trim().slice(0, 200),
      phone: payload.phone.trim().slice(0, 40),
      eventDate: payload.eventDate.trim().slice(0, 40),
      guestCount: Number(payload.guestCount),
      enquiryType: 'private-dining',
      subject: payload.eventType.trim().slice(0, 160),
      message: payload.message.trim().slice(0, 2500),
      status: 'pending',
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      status: 'submitted_to_backend',
      referenceId: enquiryId,
      submittedAtIso: new Date().toISOString(),
      summary: `Your private dining enquiry (${enquiryId}) for ${payload.guestCount} guests on ${payload.eventDate} has been recorded by Maison de Curry.`,
      directFallbackUrl: `https://wa.me/971524066183?text=${whatsappText}`,
      persistedToFirestore: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `enquiries/${enquiryId}`);
  }
}

export async function submitContactEnquiry(
  payload: ContactFormPayload
): Promise<ServiceSubmissionResult> {
  const gate = await runServerValidationGate({
    ...payload,
    enquiryType: 'contact',
  });

  if (!gate.ok) {
    throw new Error(gate.error || 'Contact form validation failed.');
  }

  const enquiryId = generateDocId('enq');
  const mailBody = encodeURIComponent(
    `Reference: ${enquiryId}\nName: ${payload.name}\nEmail: ${payload.email}\nPhone: ${payload.phone || 'Not provided'}\n\n${payload.message}`
  );

  try {
    await setDoc(doc(db, 'enquiries', enquiryId), {
      name: payload.name.trim().slice(0, 120),
      email: payload.email.trim().slice(0, 200),
      phone: (payload.phone || '').trim().slice(0, 40),
      eventDate: '',
      guestCount: null,
      enquiryType: 'contact',
      subject: payload.subject.trim().slice(0, 160),
      message: payload.message.trim().slice(0, 2500),
      status: 'pending',
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      status: 'submitted_to_backend',
      referenceId: enquiryId,
      submittedAtIso: new Date().toISOString(),
      summary: `Your message (${enquiryId}) has been securely recorded by Maison de Curry.`,
      directFallbackUrl: `mailto:${RESTAURANT_INFO.contact.email}?subject=${encodeURIComponent(
        `[Website Enquiry] ${payload.subject}`
      )}&body=${mailBody}`,
      persistedToFirestore: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `enquiries/${enquiryId}`);
  }
}

export async function submitTableReservation(
  payload: TableReservationPayload,
  whatsappRaw?: string
): Promise<ReservationSubmissionResult> {
  let sanitized = {
    guestName: payload.guestName.trim().slice(0, 120),
    guestEmail: payload.guestEmail.trim().slice(0, 200),
    guestPhone: payload.guestPhone.trim().slice(0, 40),
    partySize: payload.partySize.trim().slice(0, 30),
    seating: payload.seating.trim().slice(0, 120),
    timeSlot: payload.timeSlot.trim().slice(0, 80),
    preferredDate: payload.preferredDate.trim().slice(0, 40),
    specialNotes: (payload.specialNotes || '').trim().slice(0, 1000),
  };

  try {
    const resp = await fetch('/api/reservations/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (resp.status !== 404) {
      const json = await resp.json();
      if (!resp.ok) {
        throw new Error(json.error || 'Please check your reservation details.');
      }
      if (json.sanitized) {
        sanitized = json.sanitized;
      }
    }
  } catch (err) {
    if (err instanceof Error && err.message !== 'Failed to fetch') {
      throw err;
    }
  }

  const reservationId = generateDocId('res');
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase().replace(/[^A-Z0-9]/g, 'X');
  const timeCode = Date.now().toString(36).toUpperCase().slice(-4);
  const bookingReference = `MDC-${timeCode}${suffix}`.slice(0, 16);

  const digits = (whatsappRaw || RESTAURANT_INFO.contact.whatsappDisplay).replace(/\D/g, '');
  const whatsappText = encodeURIComponent(
    `Reservation Ref: ${bookingReference} | Name: ${sanitized.guestName} | Guests: ${sanitized.partySize} | Date: ${sanitized.preferredDate} | Window: ${sanitized.timeSlot} | Seating: ${sanitized.seating}${
      sanitized.specialNotes ? ` | Notes: ${sanitized.specialNotes}` : ''
    }`
  );

  try {
    await setDoc(doc(db, 'reservations', reservationId), {
      bookingReference,
      guestName: sanitized.guestName,
      guestEmail: sanitized.guestEmail,
      guestPhone: sanitized.guestPhone,
      partySize: sanitized.partySize,
      seating: sanitized.seating,
      timeSlot: sanitized.timeSlot,
      preferredDate: sanitized.preferredDate,
      specialNotes: sanitized.specialNotes,
      status: 'pending',
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      reservationId,
      bookingReference,
      submittedAtIso: new Date().toISOString(),
      summary: `Reservation request ${bookingReference} for ${sanitized.partySize} ${
        sanitized.partySize === '1' ? 'guest' : 'guests'
      } (${sanitized.seating} · ${sanitized.timeSlot}) on ${sanitized.preferredDate} has been recorded.`,
      whatsappConciergeUrl: `https://wa.me/${digits}?text=${whatsappText}`,
      persistedToFirestore: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reservations/${reservationId}`);
  }
}

