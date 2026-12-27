import type { Comment, NewOffer, Offer, OfferListItem, User } from './types/types';

type ApiUser = {
  name: string;
  email: string;
  avatar: string;
  type: 'обычный' | 'pro';
};

export type ApiOfferListItem = Omit<OfferListItem, 'type'> & {
  housingType: OfferListItem['type'];
  postDate: string;
  commentCount: number;
};

export type ApiOffer = ApiOfferListItem & {
  description: string;
  images: string[];
  roomsCount: number;
  guestsCount: number;
  amenities: string[];
  author: ApiUser | null;
};

export type ApiComment = {
  id: string;
  text: string;
  postDate: string;
  rating: number;
  user: ApiUser;
};

const toUser = ({ name, email, avatar, type }: ApiUser): User => ({
  name, email, avatarUrl: avatar, isPro: type === 'pro',
});

export const toOfferListItem = (offer: ApiOfferListItem): OfferListItem => ({
  id: offer.id,
  title: offer.title,
  price: offer.price,
  rating: offer.rating,
  isPremium: offer.isPremium,
  isFavorite: offer.isFavorite,
  city: offer.city,
  location: offer.location,
  previewImage: offer.previewImage,
  type: offer.housingType,
});

export const toOffer = (offer: ApiOffer): Offer => ({
  ...toOfferListItem(offer),
  description: offer.description,
  images: offer.images,
  bedrooms: offer.roomsCount,
  maxAdults: offer.guestsCount,
  goods: offer.amenities,
  host: offer.author ? toUser(offer.author) : null,
});

export const toOfferRequest = (offer: NewOffer) => ({
  title: offer.title,
  description: offer.description,
  city: offer.city,
  location: offer.location,
  previewImage: offer.previewImage,
  images: offer.images,
  isPremium: offer.isPremium,
  housingType: offer.type,
  roomsCount: offer.bedrooms,
  guestsCount: offer.maxAdults,
  price: offer.price,
  amenities: offer.goods,
});

export const toComment = (comment: ApiComment): Comment => ({
  id: comment.id,
  comment: comment.text,
  date: comment.postDate,
  rating: comment.rating,
  user: toUser(comment.user),
});
