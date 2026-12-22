import { createReducer } from '@reduxjs/toolkit';
import { AuthorizationStatus } from '../../consts';
import type { FavoriteOffer } from '../../types';
import { requireAuthorization } from '../action';
import { changeFavoriteAction, fetchFavoritesAction } from '../api-actions';

type FavoritesState = {
  offers: FavoriteOffer[];
  status: 'idle' | 'loading' | 'loaded' | 'error';
  requestId: string | null;
  pendingIds: string[];
  revision: number;
};

const initialState: FavoritesState = {
  offers: [],
  status: 'idle',
  requestId: null,
  pendingIds: [],
  revision: 0,
};

export const favoritesReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(requireAuthorization, (_state, action) => {
      if (action.payload !== AuthorizationStatus.Auth) {
        return initialState;
      }
    })
    .addCase(fetchFavoritesAction.pending, (state, action) => {
      state.status = 'loading';
      state.requestId = action.meta.requestId;
    })
    .addCase(fetchFavoritesAction.fulfilled, (state, action) => {
      if (state.requestId === action.meta.requestId) {
        state.offers = action.payload;
        state.status = 'loaded';
      }
    })
    .addCase(fetchFavoritesAction.rejected, (state, action) => {
      if (state.requestId === action.meta.requestId) {
        state.status = 'error';
      }
    })
    .addCase(changeFavoriteAction.pending, (state, action) => {
      state.pendingIds.push(action.meta.arg.offerId);
    })
    .addCase(changeFavoriteAction.fulfilled, (state, action) => {
      state.revision++;
      state.pendingIds = state.pendingIds.filter((id) => id !== action.meta.arg.offerId);
      const offer = action.payload;
      if (offer.isFavorite) {
        const index = state.offers.findIndex((item) => item.id === offer.id);
        const favorite = { ...offer, isFavorite: true as const };
        if (index === -1) {
          state.offers.push(favorite);
        } else {
          state.offers[index] = favorite;
        }
      } else {
        state.offers = state.offers.filter((item) => item.id !== offer.id);
      }
    })
    .addCase(changeFavoriteAction.rejected, (state, action) => {
      state.pendingIds = state.pendingIds.filter((id) => id !== action.meta.arg.offerId);
    });
});
