import { MenuItem } from '../types/restaurant';

export type CulinaryOriginId = 'Asia' | 'Europe' | 'Africa' | 'South America';

export interface CulinaryOriginProfile {
  id: CulinaryOriginId;
  headline: string;
  craftFocus: string;
  aromatics: string[];
  accentDescription: string;
  featuredDishIds: string[];
}

export interface DishProvenance {
  originRegion: CulinaryOriginId;
  spiceProfile: string;
  aromaticNotes: string[];
  pairingSuggestion: string;
}

export const CULINARY_ORIGIN_PROFILES: CulinaryOriginProfile[] = [
  {
    id: 'Asia',
    headline: 'Aromatic Emulsions & Whole-Spice Tempering',
    craftFocus:
      'Fragrant jungle curry infusions, Kashmiri spice depth, and citrus-led cold kitchen plates inspired by coastal and highland spice routes.',
    aromatics: [
      'Wild Jungle Curry Leaves',
      'Toasted Kashmiri Chili',
      'Green Cardamom',
      'Fresh Pomelo Zest',
    ],
    accentDescription:
      'Anchoring Maison de Curry’s namesake spice artistry across bright salads and layered sauces.',
    featuredDishIds: ['pomelo-salad', 'house-rogan-josh', 'rogan-josh-bologneise'],
  },
  {
    id: 'Europe',
    headline: 'Artisanal Risottos & Mediterranean Craft',
    craftFocus:
      'Slow-stirred risotto discipline, creamy burrata pairings, and slow-simmered bologneise technique bridging classic tables with global spices.',
    aromatics: [
      'Sweet Heirloom Tomato Jam',
      'Genovese Basil Pesto',
      'Saffron & Sofrito',
      'Aged Reductions',
    ],
    accentDescription:
      'Classical European culinary structure reimagined through signature curry aromatics.',
    featuredDishIds: ['burrata-salad', 'lobster-risotto', 'rogan-josh-bologneise'],
  },
  {
    id: 'Africa',
    headline: 'Earthy Spice Blends & Coastal Citrus',
    craftFocus:
      'Slow-roasted roots, warm earthen spice harmonies, and bright botanical finishes balanced for Dubai evening dining.',
    aromatics: [
      'Roasted Beetroot Earthiness',
      'Coriander Seed',
      'Warm Clove & Mace',
      'Zero-Proof Botanicals',
    ],
    accentDescription:
      'Grounding depth and warmth interwoven through cold kitchen accents and evening infusions.',
    featuredDishIds: ['beetroot-salad', 'curated-beverage-program'],
  },
  {
    id: 'South America',
    headline: 'Open-Flame Character & Vibrant Acidity',
    craftFocus:
      'Bright herb dressings, charred grill finishes, and crisp contrast crafted to pair with Downtown Dubai’s waterfront terrace nights.',
    aromatics: [
      'Charred Citrus',
      'Crushed Black Pepper',
      'Crisp Herb Oils',
      'House Botanicals',
    ],
    accentDescription:
      'Bringing lively contrast and contemporary grill energy to the Maison de Curry table.',
    featuredDishIds: ['caesar-salad', 'curated-beverage-program'],
  },
];

const DISH_PROVENANCE_MAP: Record<string, DishProvenance> = {
  'burrata-salad': {
    originRegion: 'Europe',
    spiceProfile: 'Delicate Herbaceous & Sweet-Acidic',
    aromaticNotes: ['Heirloom Tomato Jam', 'Sweet Basil Pesto', 'Extra-Virgin Olive Oil'],
    pairingSuggestion: 'Crisp zero-proof citrus spritz or afternoon terrace aperitif',
  },
  'lobster-risotto': {
    originRegion: 'Asia',
    spiceProfile: 'Fragrant Jungle Curry & Shellfish Umami',
    aromaticNotes: ['Jungle Curry Leaves', 'Roasted Vegetable Sofrito', 'Poached Lobster'],
    pairingSuggestion: 'Mineral white wine or signature house botanical cocktail',
  },
  'rogan-josh-bologneise': {
    originRegion: 'Asia',
    spiceProfile: 'Warm Kashmiri Spices & Slow-Simmered Richness',
    aromaticNotes: ['Toasted Whole Cardamom', 'Kashmiri Spice Blend', 'Slow-Simmered Ragù'],
    pairingSuggestion: 'Medium-to-full-bodied red pour for terrace evenings',
  },
  'pomelo-salad': {
    originRegion: 'Asia',
    spiceProfile: 'Bright Citrus & Fresh Aromatic Herb',
    aromaticNotes: ['Segmented Pomelo', 'Aromatic Leaves', 'Crisp Citrus Dressing'],
    pairingSuggestion: 'Happy Hour botanical spritz (1:00 PM – 6:00 PM)',
  },
  'beetroot-salad': {
    originRegion: 'Africa',
    spiceProfile: 'Roasted Earthiness & Balanced Spice',
    aromaticNotes: ['Slow-Roasted Beetroot', 'Warm Coriander', 'Seasonal Cold Accents'],
    pairingSuggestion: 'Light herbal infusion or sparkling aperitif',
  },
  'caesar-salad': {
    originRegion: 'South America',
    spiceProfile: 'Savory Cracked Pepper & Crisp Table Finish',
    aromaticNotes: ['Cracked Black Pepper', 'Savory Dressing', 'Crisp Leaves'],
    pairingSuggestion: 'Chilled terrace white or crisp house cocktail',
  },
  'house-rogan-josh': {
    originRegion: 'Asia',
    spiceProfile: 'Aromatic Kashmiri Whole-Spice Depth',
    aromaticNotes: ['Green Cardamom', 'Clove & Cinnamon Bark', 'Slow-Braised Sauce'],
    pairingSuggestion: 'Curated house cocktail or balanced red selection',
  },
  'curated-beverage-program': {
    originRegion: 'South America',
    spiceProfile: 'Botanical, Citrus & Spiced Evening Craft',
    aromaticNotes: ['Citrus Peel', 'Zero-Proof Botanicals', 'Spiced Syrups'],
    pairingSuggestion: 'Served daily with Happy Hour 1:00 PM – 6:00 PM',
  },
};

export function getDishProvenance(dish: MenuItem): DishProvenance {
  if (DISH_PROVENANCE_MAP[dish.id]) {
    return DISH_PROVENANCE_MAP[dish.id];
  }
  if (dish.category === 'signature-curries') {
    return {
      originRegion: 'Asia',
      spiceProfile: 'House Curry Spice Blend',
      aromaticNotes: ['Warm Whole Spices', 'Slow-Simmered Emulsion'],
      pairingSuggestion: 'Sommelier pairing confirmed at the table',
    };
  }
  if (dish.category === 'farinaceous-grills') {
    return {
      originRegion: 'Europe',
      spiceProfile: 'Contemporary Kitchen & Grill Craft',
      aromaticNotes: ['Handcrafted Reductions', 'Charred Aromatics'],
      pairingSuggestion: 'Sommelier pairing confirmed at the table',
    };
  }
  return {
    originRegion: 'Africa',
    spiceProfile: 'International Kitchen Selection',
    aromaticNotes: ['Seasonal Produce', 'House Spice Finish'],
    pairingSuggestion: 'Curated beverage pairings available daily',
  };
}
