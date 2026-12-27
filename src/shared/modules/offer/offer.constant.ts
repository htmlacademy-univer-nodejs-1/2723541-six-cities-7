export const DEFAULT_OFFER_COUNT = 60;
export const DEFAULT_PREMIUM_OFFER_COUNT = 3;
export const DEFAULT_RATING = 1;

export const OFFER_LIMITS = {
  title: { min: 10, max: 100 },
  description: { min: 20, max: 1024 },
  images: { min: 6, max: 6 },
  roomsCount: { min: 1, max: 8 },
  guestsCount: { min: 1, max: 10 },
  price: { min: 100, max: 100000 },
  amenities: { min: 1 },
} as const;
