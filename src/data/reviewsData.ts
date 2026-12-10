import { ReviewSourceSummary, VerifiedReviewEntry } from '../types/restaurant';

export const REVIEW_SOURCE_SUMMARIES: ReviewSourceSummary[] = [
  {
    id: 'src-opentable',
    platform: 'OpenTable & Dining Directories',
    ratingLabel: '4.5 – 4.8 / 5.0',
    reviewFocus:
      'Consistently recognized by diners for front-row Burj Khalifa and Dubai Fountain terrace views, contemporary curry dishes, and celebration hosting.',
    attributionNote: 'Aggregated rating range from public dining directories.',
    verifiedUrl: 'https://www.opentable.com/s?term=Maison+de+Curry+Dubai',
  },
  {
    id: 'src-dubai-dining',
    platform: 'Downtown Dubai Guest Consensus',
    ratingLabel: 'Terrace & Occasion Favorite',
    reviewFocus:
      'Frequently highlighted for sunset Happy Hour, birthday celebrations, attentive hospitality, and global flavor pairings across Asia, Europe, Africa, and South America.',
    attributionNote: 'Summary of recurring themes noted in verified public listings.',
  },
];

// Honest boundary: Individual verbatim guest quotes are intentionally empty in Part 1
// rather than inventing or fabricating testimonials. Part 2 Firestore integration will
// populate moderated, verified guest reviews.
export const VERIFIED_REVIEWS: VerifiedReviewEntry[] = [];
