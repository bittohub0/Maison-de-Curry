import { PrivateDiningSpace, RestaurantEvent } from '../types/restaurant';

export const RESTAURANT_EVENTS: RestaurantEvent[] = [
  {
    id: 'happy-hour',
    slug: 'daily-happy-hour',
    title: 'Golden Hour at Souk Al Bahar',
    subtitle: 'Daily Happy Hour',
    scheduleLabel: 'Daily · 1:00 PM – 6:00 PM',
    status: 'recurring',
    description:
      'Unwind on the terrace or inside the lounge with Maison de Curry’s daily Happy Hour beverage selection overlooking Downtown Dubai.',
    highlights: [
      'Daily from 1:00 PM to 6:00 PM',
      'Available across indoor lounge and terrace seating subject to availability',
      'Full beverage inclusions verified at the venue',
    ],
    image: '/src/assets/images/hero_dubai_terrace_1796727081205.jpg',
    bookingRequired: false,
    pricingNote: 'Menu & pricing verified at venue',
    isVerified: true,
  },
  {
    id: 'ladies-night',
    slug: 'ladies-night',
    title: 'Wednesday & Sunday Ladies Night',
    subtitle: 'Bi-Weekly Evening Gathering',
    scheduleLabel: 'Wednesdays & Sundays · 5:00 PM – 8:00 PM',
    status: 'recurring',
    description:
      'Midweek and Sunday evening ambiance overlooking the Dubai Fountain and Burj Khalifa promenade with dedicated hospitality.',
    highlights: [
      'Every Wednesday and Sunday from 5:00 PM to 8:00 PM',
      'Front-row terrace atmosphere facing the Dubai Fountain',
      'Package details confirmed directly with reservations concierge',
    ],
    image: '/src/assets/images/interior_dining_room_1796727083066.jpg',
    bookingRequired: true,
    pricingNote: 'Current package terms verified with concierge',
    isVerified: true,
  },
  {
    id: 'new-years-eve',
    slug: 'new-years-eve',
    title: "New Year's Eve at Maison de Curry",
    subtitle: 'Seasonal Celebration Template',
    scheduleLabel: 'December 31 · Timing & Seating Tiers Requiring Verification',
    startDateIso: '2026-12-31T19:00:00+04:00',
    endDateIso: '2027-01-01T03:00:00+04:00',
    status: 'template',
    description:
      "Front-row Downtown Dubai vantage point for New Year's Eve celebrations facing the Burj Khalifa and Dubai Fountain.",
    highlights: [
      'Direct sightlines toward Burj Khalifa & Downtown Dubai',
      'Indoor salon and outdoor terrace seating allocations',
      'Official seasonal set menus and minimum spend tiers require verification upon release',
    ],
    image: '/src/assets/images/hero_dubai_terrace_1796727081205.jpg',
    bookingRequired: true,
    pricingNote: 'Seasonal pricing & official package release require verification',
    isVerified: false,
  },
];

export const PRIVATE_DINING_SPACES: PrivateDiningSpace[] = [
  {
    id: 'terrace-promenade',
    name: 'Burj View Outdoor Terrace',
    setting: 'Terrace',
    capacityLabel: 'Capacity requires verification for bespoke group buyouts',
    isCapacityVerified: false,
    description:
      'Open-air dining along the Souk Al Bahar waterfront promenade with unobstructed views of the Burj Khalifa and Dubai Fountain shows.',
    suitableOccasions: [
      'Milestone Birthday Dinners',
      'Evening Cocktail Receptions',
      'Executive Hospitality',
    ],
    facilitiesNote:
      'Dedicated service brigade and custom group dining menus arranged upon consultation.',
    image: '/src/assets/images/hero_dubai_terrace_1796727081205.jpg',
  },
  {
    id: 'main-salon-lounge',
    name: 'The Main Dining Salon',
    setting: 'Indoor',
    capacityLabel: 'Capacity requires verification with events team',
    isCapacityVerified: false,
    description:
      'Warm espresso timber paneling, arched stone architecture, and intimate ambient lighting tailored for private group dining.',
    suitableOccasions: [
      'Corporate Dinners',
      'Family Celebrations',
      'Private Tasting Evenings',
    ],
    facilitiesNote:
      'Audio-visual & seating configuration options verified directly with the events desk.',
    image: '/src/assets/images/private_dining_salon_1796727084118.jpg',
  },
  {
    id: 'full-venue-buyout',
    name: 'Full Venue Exclusivity',
    setting: 'Full Venue',
    capacityLabel: 'Full capacity & buyout terms require verification',
    isCapacityVerified: false,
    description:
      'Combined access to both the indoor dining room and fountain-facing terrace for flagship private celebrations in Downtown Dubai.',
    suitableOccasions: [
      'Brand Launches',
      'Gala Receptions',
      'Seasonal Full-Venue Celebrations',
    ],
    facilitiesNote:
      'Bespoke culinary curation and dedicated floor management coordinated via WhatsApp or email.',
    image: '/src/assets/images/interior_dining_room_1796727083066.jpg',
  },
];
