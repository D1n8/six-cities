import { createAction } from '@reduxjs/toolkit';
import type { AuthorizationStatus } from '../consts';
import type { City, Offer, User } from '../types';

export const changeCity = createAction<City>('changeCity');
export const loadOffers = createAction<Offer[]>('loadOffers');
export const requireAuthorization = createAction<AuthorizationStatus>('requireAuthorization');
export const setUser = createAction<User>('setUser');
