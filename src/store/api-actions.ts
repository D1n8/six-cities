import { createAsyncThunk } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';
import type { AxiosInstance } from 'axios';
import { AuthorizationStatus } from '../consts';
import { dropToken, saveToken } from '../services/token';
import type { AuthData, AuthInfo, Offer } from '../types';
import { loadOffers, requireAuthorization, setUser } from './action';

type AuthError = {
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
      if (isAxiosError<AuthError>(error)) {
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
