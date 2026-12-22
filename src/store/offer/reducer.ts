import { createReducer } from '@reduxjs/toolkit';
import { AuthorizationStatus } from '../../consts';
import type { OfferPageData } from '../../types';
import { requireAuthorization } from '../action';
import { changeFavoriteAction, fetchFavoritesAction, fetchOfferAction, postReviewAction } from '../api-actions';

type OfferState = {
  id: string | null;
  requestId: string | null;
  status: 'idle' | 'loading' | 'loaded' | 'not-found' | 'error';
  data: OfferPageData | null;
};

const initialState: OfferState = {
  id: null,
  requestId: null,
  status: 'idle',
  data: null,
};

export const offerReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(requireAuthorization, (state, action) => {
      if (action.payload !== AuthorizationStatus.Auth && state.data) {
        state.data.offer.isFavorite = false;
        state.data.nearbyOffers.forEach((offer) => {
          offer.isFavorite = false;
        });
      }
    })
    .addCase(fetchFavoritesAction.fulfilled, (state, action) => {
      if (state.data) {
        const ids = new Set(action.payload.map((offer) => offer.id));
        state.data.offer.isFavorite = ids.has(state.data.offer.id);
        state.data.nearbyOffers.forEach((offer) => {
          offer.isFavorite = ids.has(offer.id);
        });
      }
    })
    .addCase(changeFavoriteAction.fulfilled, (state, action) => {
      if (state.data) {
        if (state.data.offer.id === action.payload.id) {
          state.data.offer.isFavorite = action.payload.isFavorite;
        }
        const nearby = state.data.nearbyOffers.find((offer) => offer.id === action.payload.id);
        if (nearby) {
          nearby.isFavorite = action.payload.isFavorite;
        }
      }
    })
    .addCase(fetchOfferAction.pending, (_state, action) => ({
      id: action.meta.arg,
      requestId: action.meta.requestId,
      status: 'loading',
      data: null,
    }))
    .addCase(fetchOfferAction.fulfilled, (state, action) => {
      if (state.requestId === action.meta.requestId) {
        state.status = 'loaded';
        state.data = action.payload;
      }
    })
    .addCase(fetchOfferAction.rejected, (state, action) => {
      if (state.requestId === action.meta.requestId) {
        state.status = action.payload ?? 'error';
      }
    })
    .addCase(postReviewAction.fulfilled, (state, action) => {
      if (state.id === action.meta.arg.offerId && state.data) {
        state.data.reviews.unshift(action.payload);
      }
    });
});
