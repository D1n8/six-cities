import type { FavoriteOffer, Offer, OfferDetails, OfferPageData, Review, User } from '../types';

export const user: User = {
  name: 'Test User',
  email: 'user@example.com',
  avatarUrl: '/img/avatar.svg',
  isPro: false,
};

export const offer: Offer = {
  id: 'offer-1',
  title: 'Paris apartment',
  type: 'apartment',
  price: 120,
  previewImage: '/img/apartment-01.jpg',
  city: {
    name: 'Paris',
    location: { latitude: 48.85661, longitude: 2.351499, zoom: 12 },
  },
  location: { latitude: 48.86, longitude: 2.35, zoom: 16 },
  isFavorite: false,
  isPremium: true,
  rating: 4.5,
};

export const nearbyOffer: Offer = {
  ...offer,
  id: 'offer-2',
  title: 'Quiet room',
  type: 'room',
  price: 80,
  isFavorite: true,
  isPremium: false,
};

export const favoriteOffer: FavoriteOffer = { ...offer, isFavorite: true };

export const offerDetails: OfferDetails = {
  ...offer,
  description: 'A comfortable apartment close to the city centre.',
  bedrooms: 2,
  maxAdults: 4,
  goods: ['Kitchen', 'Wi-Fi'],
  host: { name: 'Host', avatarUrl: '/img/avatar-max.jpg', isPro: true },
  images: ['/img/apartment-01.jpg', '/img/apartment-02.jpg'],
};

export const review: Review = {
  id: 'review-1',
  comment: 'A comfortable apartment with a friendly host and an excellent location.',
  date: '2026-06-15T12:00:00.000Z',
  rating: 5,
  user: { name: 'Reviewer', avatarUrl: '/img/avatar-max.jpg', isPro: false },
};

export const offerPageData: OfferPageData = {
  offer: offerDetails,
  nearbyOffers: [nearbyOffer],
  reviews: [review],
};
