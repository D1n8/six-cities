import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '..';

export const selectCity = (state: RootState) => state.offers.city;
export const selectOffers = (state: RootState) => state.offers.offers;
export const selectIsOffersLoading = (state: RootState) => state.offers.isOffersLoading;
export const selectHasOffersLoadingError = (state: RootState) => state.offers.hasOffersLoadingError;

export const selectCityOffers = createSelector(
  [selectOffers, selectCity],
  (offers, city) => offers.filter((offer) => offer.city.name === city.title),
);
