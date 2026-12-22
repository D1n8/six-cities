import { createAsyncThunk } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';
import type { AxiosInstance } from 'axios';
import { AuthorizationStatus } from '../consts';
import { dropToken, getToken, saveToken } from '../services/token';
import type { AuthData, AuthInfo, FavoriteData, FavoriteOffer, Offer, OfferDetails, OfferPageData, Review, ReviewData } from '../types';
import { loadOffers, requireAuthorization, setUser } from './action';

type ApiError = {
  message: string;
  details?: { messages: string[] }[];
};

type FavoritesRequestState = {
  favorites: {
    status: string;
    pendingIds: string[];
    offers: FavoriteOffer[];
    revision: number;
  };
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

export const fetchFavoritesAction = createAsyncThunk<FavoriteOffer[], undefined, {
  extra: AxiosInstance;
  state: FavoritesRequestState;
  rejectValue: 'unauthorized' | 'error';
}>(
  'favorites/fetchFavorites',
  async (_arg, { dispatch, extra: api, getState, rejectWithValue }) => {
    const requestToken = getToken();
    const revision = getState().favorites.revision;
    try {
      const { data } = await api.get<FavoriteOffer[]>('/favorite');
      if (getToken() !== requestToken) {
        return rejectWithValue('error');
      }
      return getState().favorites.revision === revision ? data : getState().favorites.offers;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 401 && getToken() === requestToken) {
        dropToken();
        dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
        return rejectWithValue('unauthorized');
      }
      return rejectWithValue('error');
    }
  },
  { condition: (_arg, { getState }) => getState().favorites.status !== 'loading' },
);

export const changeFavoriteAction = createAsyncThunk<Offer, FavoriteData, {
  extra: AxiosInstance;
  state: FavoritesRequestState;
  rejectValue: 'unauthorized' | 'error';
}>(
  'favorites/changeFavorite',
  async ({ offerId, isFavorite }, { dispatch, extra: api, rejectWithValue }) => {
    const requestToken = getToken();
    try {
      const { data } = await api.post<Offer>(`/favorite/${offerId}/${Number(isFavorite)}`);
      return getToken() === requestToken ? data : rejectWithValue('error');
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 401 && getToken() === requestToken) {
        dropToken();
        dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
        return rejectWithValue('unauthorized');
      }
      return rejectWithValue('error');
    }
  },
  {
    condition: ({ offerId }, { getState }) => {
      const { status, pendingIds } = getState().favorites;
      return status !== 'loading' && !pendingIds.includes(offerId);
    },
  },
);

export const checkAuthAction = createAsyncThunk<void, undefined, {
  extra: AxiosInstance;
  state: FavoritesRequestState;
}>(
  'user/checkAuth',
  async (_arg, { dispatch, extra: api }) => {
    try {
      const { data } = await api.get<AuthInfo>('/login');
      const { token, ...user } = data;
      saveToken(token);
      dispatch(setUser(user));
      dispatch(requireAuthorization(AuthorizationStatus.Auth));
      dispatch(fetchFavoritesAction());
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
  state: FavoritesRequestState;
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
      dispatch(fetchFavoritesAction());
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
