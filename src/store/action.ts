import { createAction } from '@reduxjs/toolkit';
import type { City, Offer } from '../types';

export const changeCity = createAction<City>('changeCity');
export const loadOffers = createAction<Offer[]>('loadOffers');
