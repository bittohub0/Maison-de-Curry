export type DietaryTag =
  | 'Vegetarian'
  | 'Gluten-Free Option'
  | 'Seafood'
  | 'Signature Spice'
  | 'Chef Selection';

export type MenuCategoryId = string;

export interface MenuCategory {
  id: string;
  name?: string;
  label: string;
  slug: string;
  subtitle: string;
  description?: string;
  displayOrder: number;
  published: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategoryId;
  categoryId?: string;
  description: string;
  priceAed: number | null;
  currency?: string;
  priceNote: string;
  dietary: DietaryTag[];
  allergens?: string[];
  available?: boolean;
  featured: boolean;
  published?: boolean;
  displayOrder?: number;
  seasonal?: boolean;
  image?: string;
  imageUrl?: string;
  modelUrl?: string;
  isPriceVerified: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type EventStatus = 'recurring' | 'upcoming' | 'past' | 'template';

export interface RestaurantEvent {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  scheduleLabel: string;
  startDateIso?: string;
  endDateIso?: string;
  status: EventStatus;
  description: string;
  highlights: string[];
  packageInfo?: string;
  bookingUrl?: string;
  image?: string;
  imageUrl?: string;
  bookingRequired: boolean;
  pricingNote: string;
  isVerified: boolean;
  published?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PrivateDiningSpace {
  id: string;
  name: string;
  setting: 'Indoor' | 'Terrace' | 'Full Venue';
  capacity?: number | null;
  capacityLabel: string;
  isCapacityVerified: boolean;
  description: string;
  suitableOccasions: string[];
  facilities?: string[];
  facilitiesNote: string;
  image?: string;
  imageUrl?: string;
  published?: boolean;
  displayOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

export type GalleryCategory = 'Food' | 'Interior' | 'Terrace' | 'Events' | 'Atmosphere';

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  caption: string;
  altText?: string;
  image?: string;
  imageUrl?: string;
  storagePath?: string;
  displayOrder?: number;
  featured?: boolean;
  published?: boolean;
  aspect: 'landscape' | 'portrait' | 'square';
  createdAt?: string;
  updatedAt?: string;
}

export interface ReviewSourceSummary {
  id: string;
  platform: string;
  ratingLabel: string;
  reviewFocus: string;
  attributionNote: string;
  verifiedUrl?: string;
}

export interface VerifiedReviewEntry {
  id: string;
  author: string;
  source: string;
  sourceUrl?: string;
  dateLabel: string;
  rating: number | null;
  highlight: string;
  approved?: boolean;
  isVerifiedVerbatim: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type EnquiryType = 'contact' | 'private-dining' | 'event';
export type EnquiryStatus = 'pending' | 'contacted' | 'resolved';

export interface GuestEnquiryRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  eventDate?: string;
  guestCount?: number | null;
  enquiryType: EnquiryType;
  subject?: string;
  message: string;
  status: EnquiryStatus;
  adminNotes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  displayName: string;
  role: 'super_admin' | 'editor';
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface SiteSettingsRecord {
  id?: string;
  brandName: string;
  tagline: string;
  address: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  hoursWeekday: string;
  hoursWeekend: string;
  instagramUrl: string;
  reservationUrl: string;
  footerNote: string;
  privacyPolicyNotice: string;
  termsNotice: string;
  ownerApproved: boolean;
  updatedAt?: string;
}

export interface AuditLogRecord {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  collectionName: string;
  documentId?: string;
  summary: string;
  createdAt?: string;
}

export interface PrivateDiningEnquiryPayload {
  name: string;
  email: string;
  phone: string;
  eventDate: string;
  guestCount: number;
  eventType: string;
  message: string;
  website?: string; // Honeypot spam trap
}

export interface ContactFormPayload {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  website?: string; // Honeypot spam trap
}

export interface ServiceSubmissionResult {
  status: 'submitted_to_backend' | 'queued_for_part2' | 'validation_error';
  referenceId: string;
  submittedAtIso: string;
  summary: string;
  directFallbackUrl: string;
  persistedToFirestore: boolean;
}

export type ReservationStatus = 'pending' | 'confirmed' | 'seated' | 'cancelled';

export interface TableReservationPayload {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  partySize: string;
  seating: string;
  timeSlot: string;
  preferredDate: string;
  specialNotes?: string;
  website?: string; // Honeypot spam trap
}

export interface TableReservationRecord {
  id: string;
  bookingReference: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  partySize: string;
  seating: string;
  timeSlot: string;
  preferredDate: string;
  specialNotes?: string;
  status: ReservationStatus;
  adminNotes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ReservationSubmissionResult {
  reservationId: string;
  bookingReference: string;
  submittedAtIso: string;
  summary: string;
  whatsappConciergeUrl: string;
  persistedToFirestore: boolean;
}

