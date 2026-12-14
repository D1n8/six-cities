import { createReducer } from '@reduxjs/toolkit';
import { AuthorizationStatus, CITIES } from '../consts';
import type { City, Offer, OfferPageData, User } from '../types';
import { changeCity, loadOffers, requireAuthorization, setUser } from './action';
import { fetchOfferAction, fetchOffersAction, postReviewAction } from './api-actions';

type State = {
  city: City;
  offers: Offer[];
  isOffersLoading: boolean;
  hasOffersLoadingError: boolean;
  authorizationStatus: AuthorizationStatus;
  user: User | null;
  offerPage: {
    id: string | null;
    requestId: string | null;
    status: 'idle' | 'loading' | 'loaded' | 'not-found' | 'error';
    data: OfferPageData | null;
  };
};

const initialState: State = {
  city: CITIES[0],
  offers: [],
  isOffersLoading: true,
  hasOffersLoadingError: false,
  authorizationStatus: AuthorizationStatus.Unknown,
  user: null,
  offerPage: {
    id: null,
    requestId: null,
    status: 'idle',
    data: null,
  },
};

export const reducer = createReducer(initialState, (builder) => {
  builder
    .addCase(changeCity, (state, action) => {
      state.city = action.payload;
    })
    .addCase(loadOffers, (state, action) => {
      state.offers = action.payload;
    })
    .addCase(requireAuthorization, (state, action) => {
      state.authorizationStatus = action.payload;
      if (action.payload !== AuthorizationStatus.Auth) {
        state.user = null;
      }
    })
    .addCase(setUser, (state, action) => {
      state.user = action.payload;
    })
    .addCase(fetchOffersAction.pending, (state) => {
      state.isOffersLoading = true;
      state.hasOffersLoadingError = false;
    })
    .addCase(fetchOffersAction.fulfilled, (state) => {
      state.isOffersLoading = false;
    })
    .addCase(fetchOffersAction.rejected, (state) => {
      state.isOffersLoading = false;
      state.hasOffersLoadingError = true;
    })
    .addCase(fetchOfferAction.pending, (state, action) => {
      state.offerPage = {
        id: action.meta.arg,
        requestId: action.meta.requestId,
        status: 'loading',
        data: null,
      };
    })
    .addCase(fetchOfferAction.fulfilled, (state, action) => {
      if (state.offerPage.requestId === action.meta.requestId) {
        state.offerPage.status = 'loaded';
        state.offerPage.data = action.payload;
      }
    })
    .addCase(fetchOfferAction.rejected, (state, action) => {
      if (state.offerPage.requestId === action.meta.requestId) {
        state.offerPage.status = action.payload ?? 'error';
      }
    })
    .addCase(postReviewAction.fulfilled, (state, action) => {
      if (state.offerPage.id === action.meta.arg.offerId && state.offerPage.data) {
        state.offerPage.data.reviews.unshift(action.payload);
      }
    });
});
