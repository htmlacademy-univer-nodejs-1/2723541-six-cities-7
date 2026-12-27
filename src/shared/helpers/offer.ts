import { Offer } from '../types/offer.type.js';
import { Amenity } from '../types/amenity.enum.js';
import { CityName } from '../types/city-name.enum.js';
import { HousingType } from '../types/housing-type.enum.js';
import { UserType } from '../types/user-type.enum.js';
import { isDateString } from 'class-validator';
import { CITY_LOCATIONS, RATING_LIMITS } from '../modules/offer/offer.constant.js';

const TSV_COLUMN_COUNT = 21;

function parseBoolean(value: string, field: string): boolean {
  if (value !== 'true' && value !== 'false') {
    throw new Error(`Некорректное значение ${field} в TSV: ожидается true или false`);
  }
  return value === 'true';
}

function parseCoordinate(value: string, field: string): number {
  if (!value.trim() || !Number.isFinite(Number(value))) {
    throw new Error(`Некорректная координата ${field} в TSV`);
  }
  return Number(value);
}

export function createOffer(offerData: string): Offer {
  const fields = offerData.replace(/\r?\n$/, '').split('\t');
  if (fields.length !== TSV_COLUMN_COUNT) {
    throw new Error(`В строке TSV должно быть ${TSV_COLUMN_COUNT} полей`);
  }
  const [
    title,
    description,
    postDate,
    cityName,
    previewImage,
    images,
    isPremium,
    isFavorite,
    rating,
    housingType,
    roomsCount,
    guestsCount,
    price,
    amenities,
    authorName,
    authorEmail,
    authorAvatar,
    authorPassword,
    authorType,
    latitude,
    longitude
  ] = fields;

  if (!isDateString(postDate, { strict: true })) {
    throw new Error('Некорректная дата публикации в TSV');
  }

  const location = {
    latitude: parseCoordinate(latitude, 'latitude'),
    longitude: parseCoordinate(longitude, 'longitude')
  };

  const author = {
    name: authorName,
    email: authorEmail,
    avatar: authorAvatar,
    password: authorPassword,
    type: authorType as UserType
  };

  const name = cityName as CityName;
  if (!Object.hasOwn(CITY_LOCATIONS, name)) {
    throw new Error('Неизвестный город в TSV');
  }
  const city = { name, location: CITY_LOCATIONS[name] };
  const numericRating = Number(rating);
  if (numericRating < RATING_LIMITS.min || numericRating > RATING_LIMITS.max ||
    !Number.isFinite(numericRating) || Number(numericRating.toFixed(RATING_LIMITS.digits)) !== numericRating) {
    throw new Error('Некорректный рейтинг в TSV');
  }

  return {
    title,
    description,
    postDate: new Date(postDate),

    city,

    previewImage,
    images: images.split(';'),
    isPremium: parseBoolean(isPremium, 'isPremium'),
    isFavorite: parseBoolean(isFavorite, 'isFavorite'),
    rating: numericRating,
    housingType: housingType as HousingType,
    roomsCount: Number(roomsCount),
    guestsCount: Number(guestsCount),
    price: Number(price),
    amenities: amenities.split(';') as Amenity[],
    author,
    commentCount: 0,
    location
  };
}
