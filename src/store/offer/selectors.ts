import { createSelector } from '@reduxjs/toolkit';
import type { City } from '../../types';
import type { RootState } from '..';

export const selectOfferPage = (state: RootState) => state.offer;
const selectOffer = (state: RootState) => state.offer.data?.offer;
const selectNearbyOffers = (state: RootState) => state.offer.data?.nearbyOffers;

export const selectOfferCity = createSelector([selectOffer], (offer): City | null => offer ? {
  title: offer.city.name,
  lat: offer.city.location.latitude,
  lng: offer.city.location.longitude,
  zoom: offer.city.location.zoom,
} : null);

export const selectOfferPoints = createSelector([selectOffer, selectNearbyOffers], (offer, nearbyOffers) =>
  offer ? [offer, ...(nearbyOffers ?? [])].map((item) => ({
    id: item.id,
    title: item.title,
    lat: item.location.latitude,
    lng: item.location.longitude,
  })) : [],
);
