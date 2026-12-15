import { createReducer } from '@reduxjs/toolkit';
import type { OfferPageData } from '../../types';
import { fetchOfferAction, postReviewAction } from '../api-actions';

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
