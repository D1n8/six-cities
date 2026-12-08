export type CityName =
  | 'Amsterdam'
  | 'Paris'
  | 'Cologne'
  | 'Brussels'
  | 'Hamburg'
  | 'Dusseldorf';

export interface User {
  name: string;
  email: string;
  avatarUrl: string;
  isPro: boolean;
}

export type AuthData = {
  email: string;
  password: string;
};

export type AuthInfo = User & { token: string };

export interface Offer {
  id: string;
  title: string;
  type: 'apartment' | 'room' | 'house' | 'hotel';
  price: number;
  previewImage: string;
  city: {
    name: CityName;
    location: Location;
  };
  location: Location;
  isFavorite: boolean;
  isPremium: boolean;
  rating: number;
}

export type Location = {
  latitude: number;
  longitude: number;
  zoom: number;
};

export interface Review {
  id: string;
  offerId: string;
  user: {
    name: string;
    avatar: string;
  };
  rating: RatingValueType;
  date: string;
  dateLabel: string;
  text: string;
}

export type FavoriteOffer = Omit<Offer, 'isFavorite'> & { isFavorite: true };

export type RatingValueType = 0 | 1 | 2 | 3 | 4 | 5;
export type RatingType = {
  value: RatingValueType;
  title: string;
};

export type City = {
  title: CityName;
  lat: number;
  lng: number;
  zoom: number;
};

export type Point = {
  title: string;
  lat: number;
  lng: number;
};

export type Points = Point[];
