import type { City } from './types';

export enum AuthorizationStatus {
  Auth = 'AUTH',
  NoAuth = 'NO_AUTH',
  Unknown = 'UNKNOWN',
}

export const CITIES: City[] = [
  { title: 'Paris', lat: 48.85661, lng: 2.351499, zoom: 12 },
  { title: 'Cologne', lat: 50.938361, lng: 6.959974, zoom: 12 },
  { title: 'Brussels', lat: 50.846557, lng: 4.351697, zoom: 12 },
  {
    title: 'Amsterdam',
    lat: 52.35514938496378,
    lng: 4.673877537499948,
    zoom: 10,
  },
  { title: 'Hamburg', lat: 53.550341, lng: 10.000654, zoom: 12 },
  { title: 'Dusseldorf', lat: 51.225402, lng: 6.776314, zoom: 12 },
];
