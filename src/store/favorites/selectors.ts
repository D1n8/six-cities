import { createSelector } from '@reduxjs/toolkit';
import { groupFavoritesByCity } from '../../entities/favorite/utils/group-favorites-by-city';
import type { CityName } from '../../types';
import type { RootState } from '..';

export const selectFavoriteOffers = (state: RootState) => state.favorites.offers;
export const selectFavoriteCount = (state: RootState) => state.favorites.offers.length;
export const selectFavoritesStatus = (state: RootState) => state.favorites.status;
export const selectFavoritePendingIds = (state: RootState) => state.favorites.pendingIds;
export const selectFavoriteGroups = createSelector([selectFavoriteOffers], groupFavoritesByCity);
export const selectFavoriteCities = createSelector([selectFavoriteGroups], (groups) =>
  (Object.keys(groups) as CityName[]).sort((first, second) => first.localeCompare(second)),
);
