import { combineReducers } from '@reduxjs/toolkit';
import { offerReducer } from './offer/reducer';
import { offersReducer } from './offers/reducer';
import { userReducer } from './user/reducer';
import { favoritesReducer } from './favorites/reducer';

export const reducer = combineReducers({
  offers: offersReducer,
  user: userReducer,
  offer: offerReducer,
  favorites: favoritesReducer,
});
