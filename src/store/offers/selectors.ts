import { createSelector } from '@reduxjs/toolkit';
import { groupFavoritesByCity } from '../../entities/favorite/utils/group-favorites-by-city';
import { isFavorite } from '../../entities/favorite/utils/is-favorite';
import type { CityName } from '../../types';
import type { RootState } from '..';

export const selectCity = (state: RootState) => state.offers.city;
export const selectOffers = (state: RootState) => state.offers.offers;
export const selectIsOffersLoading = (state: RootState) => state.offers.isOffersLoading;
export const selectHasOffersLoadingError = (state: RootState) => state.offers.hasOffersLoadingError;

export const selectCityOffers = createSelector(
  [selectOffers, selectCity],
  (offers, city) => offers.filter((offer) => offer.city.name === city.title),
);

export const selectFavoriteOffers = createSelector([selectOffers], (offers) => offers.filter(isFavorite));
export const selectFavoriteCount = (state: RootState) => selectFavoriteOffers(state).length;
export const selectFavoriteGroups = createSelector([selectFavoriteOffers], groupFavoritesByCity);
export const selectFavoriteCities = createSelector([selectFavoriteGroups], (groups) =>
  (Object.keys(groups) as CityName[]).sort((first, second) => first.localeCompare(second)),
);
