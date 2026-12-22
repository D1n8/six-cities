import { AuthorizationStatus } from '../consts';
import type { RootState } from '../store';
import { reducer } from '../store/reducer';

export function makeState(overrides: Partial<RootState> = {}): RootState {
  const initialState = reducer(undefined, { type: 'test/init' });
  return {
    ...initialState,
    offers: { ...initialState.offers, isOffersLoading: false },
    user: { authorizationStatus: AuthorizationStatus.NoAuth, user: null },
    ...overrides,
  };
}
