import { createReducer } from '@reduxjs/toolkit';
import { CITIES } from '../../consts';
import type { City, Offer } from '../../types';
import { changeCity, loadOffers } from '../action';
import { fetchOffersAction } from '../api-actions';

type OffersState = {
  city: City;
  offers: Offer[];
  isOffersLoading: boolean;
  hasOffersLoadingError: boolean;
};

const initialState: OffersState = {
  city: CITIES[0],
  offers: [],
  isOffersLoading: true,
  hasOffersLoadingError: false,
};

export const offersReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(changeCity, (state, action) => {
      state.city = action.payload;
    })
    .addCase(loadOffers, (state, action) => {
      state.offers = action.payload;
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
