import { CityName } from '../../types/city-name.enum.js';
import type { Location } from '../../types/location.type.js';

export const CITY_LOCATIONS: Record<CityName, Location> = {
  [CityName.Paris]: { latitude: 48.85661, longitude: 2.351499 },
  [CityName.Cologne]: { latitude: 50.938361, longitude: 6.959974 },
  [CityName.Brussels]: { latitude: 50.846557, longitude: 4.351697 },
  [CityName.Amsterdam]: { latitude: 52.370216, longitude: 4.895168 },
  [CityName.Hamburg]: { latitude: 53.550341, longitude: 10.000654 },
  [CityName.Dusseldorf]: { latitude: 51.225402, longitude: 6.776314 },
};

export const DEFAULT_OFFER_COUNT = 60;
export const DEFAULT_PREMIUM_OFFER_COUNT = 3;
export const DEFAULT_RATING = 1;
export const RATING_LIMITS = { min: 1, max: 5, digits: 1 } as const;

export const OFFER_LIMITS = {
  title: { min: 10, max: 100 },
  description: { min: 20, max: 1024 },
  images: { min: 6, max: 6 },
  roomsCount: { min: 1, max: 8 },
  guestsCount: { min: 1, max: 10 },
  price: { min: 100, max: 100000 },
  amenities: { min: 1 },
} as const;
