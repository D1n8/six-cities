import { AuthorizationStatus } from '../../consts';
import { user } from '../../test-utils/fixtures';
import { requireAuthorization, setUser } from '../action';
import { userReducer } from './reducer';

describe('Редьюсер пользователя', () => {
  const initialState = { authorizationStatus: AuthorizationStatus.Unknown, user: null };

  it('Возвращает начальное состояние, если состояние не передано', () => {
    expect(userReducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('Сохраняет текущее состояние при неизвестном действии', () => {
    const state = { authorizationStatus: AuthorizationStatus.Auth, user };
    expect(userReducer(state, { type: 'unknown' })).toBe(state);
  });

  it('Сохраняет данные пользователя и не изменяет статус авторизации', () => {
    expect(userReducer(initialState, setUser(user))).toEqual({ ...initialState, user });
    expect(initialState.user).toBeNull();
  });

  it('Устанавливает статус авторизованного пользователя и сохраняет его данные', () => {
    const state = { ...initialState, user };
    expect(userReducer(state, requireAuthorization(AuthorizationStatus.Auth)))
      .toEqual({ authorizationStatus: AuthorizationStatus.Auth, user });
  });

  it.each([AuthorizationStatus.NoAuth, AuthorizationStatus.Unknown])('Очищает данные пользователя при статусе %s', (status) => {
    const state = { authorizationStatus: AuthorizationStatus.Auth, user };
    expect(userReducer(state, requireAuthorization(status))).toEqual({ authorizationStatus: status, user: null });
    expect(state.user).toEqual(user);
  });
});
