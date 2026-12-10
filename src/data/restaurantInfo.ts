export const RESTAURANT_INFO = {
  brandName: 'Maison de Curry',
  tagline: 'GOOD TIMES. GREAT TASTES.',
  heroSubtitle: 'An extraordinary dining experience in the heart of Downtown Dubai.',
  location: {
    venue: 'Souk Al Bahar',
    level: 'Level 2, Souk Al Bahar',
    street: 'Sheikh Mohammed bin Rashid Boulevard',
    district: 'Downtown Dubai',
    city: 'Dubai',
    country: 'United Arab Emirates',
    fullAddress:
      'Level 2, Souk Al Bahar, Sheikh Mohammed bin Rashid Boulevard, Downtown Dubai, UAE',
    coordinates: {
      lat: 25.1948,
      lng: 55.2764,
    },
    directionsUrl:
      'https://www.google.com/maps/search/?api=1&query=Maison+de+Curry+Souk+Al+Bahar+Downtown+Dubai',
  },
  contact: {
    phoneDisplay: '+971 52 406 6183',
    phoneHref: 'tel:+971524066183',
    whatsappDisplay: '+971 52 406 6183',
    whatsappUrl:
      'https://wa.me/971524066183?text=Hello%20Maison%20de%20Curry%2C%20I%20would%20like%20to%20enquire%20regarding%20a%20table%20or%20event.',
    email: 'mdc@passionfandb.com',
    emailHref: 'mailto:mdc@passionfandb.com',
  },
  hours: [
    {
      days: 'Monday – Thursday',
      time: '12:00 PM – 2:00 AM',
      isVerified: true,
    },
    {
      days: 'Friday – Sunday',
      time: '12:00 PM – 3:00 AM',
      isVerified: true,
    },
  ],
  reservations: {
    providerName: 'Maison de Curry Concierge',
    officialWebsiteUrl: '/reservations',
    openTableSearchUrl: '/reservations',
    widgetStatusNote:
      'Submit your table request directly here for an instant booking reference, backed by direct confirmation from our Downtown Dubai concierge via WhatsApp and telephone.',
  },
  social: {
    instagramHandle: '@maisondecurry',
    instagramUrl: 'https://www.instagram.com/maisondecurry/',
    websiteUrl: 'https://maisondecurry.com/',
  },
  culinaryRoots: [
    {
      region: 'Asia',
      focus: 'Aromatic spice infusions, jungle curry emulsions, and vibrant raw preparations.',
    },
    {
      region: 'Europe',
      focus: 'Artisanal risotto techniques, Mediterranean burrata pairings, and classical reductions.',
    },
    {
      region: 'Africa',
      focus: 'Earthy spice blends, slow-roasted depth, and coastal citrus accents.',
    },
    {
      region: 'South America',
      focus: 'Charred grill character, bright acidity, and bold contemporary plating.',
    },
  ],
  verificationNotices: {
    history:
      'Founding year and detailed ownership milestones are marked as requiring verification directly from restaurant management.',
    dressCodeAndParking:
      'Souk Al Bahar valet and smart-elegant evening dress code guidelines should be confirmed directly with the concierge at +971 52 406 6183.',
  },
} as const;
