import { createReducer } from '@reduxjs/toolkit';
import { AuthorizationStatus, CITIES } from '../../consts';
import type { City, Offer } from '../../types';
import { changeCity, loadOffers, requireAuthorization } from '../action';
import { changeFavoriteAction, fetchFavoritesAction, fetchOffersAction } from '../api-actions';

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
    .addCase(requireAuthorization, (state, action) => {
      if (action.payload !== AuthorizationStatus.Auth) {
        state.offers.forEach((offer) => {
          offer.isFavorite = false;
        });
      }
    })
    .addCase(fetchFavoritesAction.fulfilled, (state, action) => {
      const ids = new Set(action.payload.map((offer) => offer.id));
      state.offers.forEach((offer) => {
        offer.isFavorite = ids.has(offer.id);
      });
    })
    .addCase(changeFavoriteAction.fulfilled, (state, action) => {
      const offer = state.offers.find((item) => item.id === action.payload.id);
      if (offer) {
        offer.isFavorite = action.payload.isFavorite;
      }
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
