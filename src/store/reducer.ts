import { createReducer } from '@reduxjs/toolkit';
import { AuthorizationStatus, CITIES } from '../consts';
import type { City, Offer, User } from '../types';
import { changeCity, loadOffers, requireAuthorization, setUser } from './action';
import { fetchOffersAction } from './api-actions';

type State = {
  city: City;
  offers: Offer[];
  isOffersLoading: boolean;
  hasOffersLoadingError: boolean;
  authorizationStatus: AuthorizationStatus;
  user: User | null;
};

const initialState: State = {
  city: CITIES[0],
  offers: [],
  isOffersLoading: true,
  hasOffersLoadingError: false,
  authorizationStatus: AuthorizationStatus.Unknown,
  user: null,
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
    });
});
