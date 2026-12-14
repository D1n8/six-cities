import { createAsyncThunk } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';
import type { AxiosInstance } from 'axios';
import { AuthorizationStatus } from '../consts';
import { dropToken, saveToken } from '../services/token';
import type { AuthData, AuthInfo, Offer, OfferDetails, OfferPageData, Review, ReviewData } from '../types';
import { loadOffers, requireAuthorization, setUser } from './action';

type ApiError = {
  message: string;
  details?: { messages: string[] }[];
};

export const fetchOffersAction = createAsyncThunk<void, undefined, {
  extra: AxiosInstance;
}>(
  'offers/fetchOffers',
  async (_arg, { dispatch, extra: api }) => {
    const { data } = await api.get<Offer[]>('/offers');
    dispatch(loadOffers(data));
  },
);

export const checkAuthAction = createAsyncThunk<void, undefined, {
  extra: AxiosInstance;
}>(
  'user/checkAuth',
  async (_arg, { dispatch, extra: api }) => {
    try {
      const { data } = await api.get<AuthInfo>('/login');
      const { token, ...user } = data;
      saveToken(token);
      dispatch(setUser(user));
      dispatch(requireAuthorization(AuthorizationStatus.Auth));
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 401) {
        dropToken();
      }
      dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
      throw error;
    }
  },
);

export const loginAction = createAsyncThunk<void, AuthData, {
  extra: AxiosInstance;
  rejectValue: string;
}>(
  'user/login',
  async (authData, { dispatch, extra: api, rejectWithValue }) => {
    try {
      const { data } = await api.post<AuthInfo>('/login', authData);
      const { token, ...user } = data;
      saveToken(token);
      dispatch(setUser(user));
      dispatch(requireAuthorization(AuthorizationStatus.Auth));
    } catch (error) {
      if (isAxiosError<ApiError>(error)) {
        const data = error.response?.data;
        const message = data?.details?.flatMap((detail) => detail.messages).join(' ') || data?.message;
        return rejectWithValue(message || 'Could not sign in. Please try again.');
      }
      return rejectWithValue('Could not sign in. Please try again.');
    }
  },
);

export const logoutAction = createAsyncThunk<void, undefined, {
  extra: AxiosInstance;
}>(
  'user/logout',
  async (_arg, { dispatch, extra: api }) => {
    try {
      await api.delete('/logout');
    } catch (error) {
      if (!isAxiosError(error) || error.response?.status !== 401) {
        throw error;
      }
    }
    dropToken();
    dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
  },
);

export const fetchOfferAction = createAsyncThunk<OfferPageData, string, {
  extra: AxiosInstance;
  rejectValue: 'not-found' | 'error';
}>(
  'offers/fetchOffer',
  async (offerId, { extra: api, rejectWithValue, signal }) => {
    try {
      const [offer, nearbyOffers, reviews] = await Promise.all([
        api.get<OfferDetails>(`/offers/${offerId}`, { signal }),
        api.get<Offer[]>(`/offers/${offerId}/nearby`, { signal }),
        api.get<Review[]>(`/comments/${offerId}`, { signal }),
      ]);
      return {
        offer: offer.data,
        nearbyOffers: nearbyOffers.data,
        reviews: reviews.data,
      };
    } catch (error) {
      return rejectWithValue(isAxiosError(error) && error.response?.status === 404
        ? 'not-found'
        : 'error');
    }
  },
);

export const postReviewAction = createAsyncThunk<Review, ReviewData, {
  extra: AxiosInstance;
  rejectValue: string;
}>(
  'offers/postReview',
  async ({ offerId, comment, rating }, { dispatch, extra: api, rejectWithValue }) => {
    try {
      const { data } = await api.post<Review>(`/comments/${offerId}`, { comment, rating });
      return data;
    } catch (error) {
      if (isAxiosError<ApiError>(error)) {
        if (error.response?.status === 401) {
          dropToken();
          dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
        }
        const data = error.response?.data;
        const message = data?.details?.flatMap((detail) => detail.messages).join(' ') || data?.message;
        return rejectWithValue(message || 'Could not submit review. Please try again.');
      }
      return rejectWithValue('Could not submit review. Please try again.');
    }
  },
);
