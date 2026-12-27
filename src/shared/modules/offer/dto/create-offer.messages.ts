export const CreateOfferValidationMessage = {
  title: {
    invalidFormat: 'Title must be a string',
    minLength: 'Minimum title length must be 10',
    maxLength: 'Maximum title length must be 100',
  },
  description: {
    invalidFormat: 'Description must be a string',
    minLength: 'Minimum description length must be 20',
    maxLength: 'Maximum description length must be 1024',
  },
  postDate: {
    invalidFormat: 'Post date must be a valid ISO date',
  },
  city: {
    invalidFormat: 'City must be a valid city object',
    invalidName: 'City must be one of the supported cities',
    invalidLocation: 'City coordinates must match the selected city',
  },
  previewImage: {
    invalidFormat: 'Preview image must be a valid URL',
  },
  images: {
    invalidFormat: 'Images must be an array',
    invalidItem: 'Each image must be a valid URL',
    invalidCount: 'Images must contain exactly 6 items',
  },
  isPremium: {
    invalidFormat: 'Premium flag must be a boolean',
  },
  housingType: {
    invalid: 'Housing type must be apartment, house, room or hotel',
  },
  roomsCount: {
    invalidFormat: 'Rooms count must be an integer',
    minValue: 'Minimum rooms count is 1',
    maxValue: 'Maximum rooms count is 8',
  },
  guestsCount: {
    invalidFormat: 'Guests count must be an integer',
    minValue: 'Minimum guests count is 1',
    maxValue: 'Maximum guests count is 10',
  },
  price: {
    invalidFormat: 'Price must be an integer',
    minValue: 'Minimum price is 100',
    maxValue: 'Maximum price is 100000',
  },
  amenities: {
    invalidFormat: 'Amenities must be an array',
    empty: 'Amenities must contain at least one item',
    invalid: 'Amenities contain an unsupported value',
    notUnique: 'Amenities must contain unique values',
  },
  location: {
    invalidFormat: 'Location must be a valid location object',
    invalidLatitude: 'Latitude must be a number from -90 to 90',
    invalidLongitude: 'Longitude must be a number from -180 to 180',
  },
} as const;
