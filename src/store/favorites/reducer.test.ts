import { AuthorizationStatus } from '../../consts';
import { favoriteOffer, offer } from '../../test-utils/fixtures';
import { requireAuthorization } from '../action';
import { changeFavoriteAction, fetchFavoritesAction } from '../api-actions';
import { favoritesReducer } from './reducer';

describe('Редьюсер избранного', () => {
  const initialState = { offers: [], status: 'idle' as const, requestId: null, pendingIds: [], revision: 0 };
  const loadedState = { ...initialState, offers: [favoriteOffer], status: 'loaded' as const, revision: 2 };
  const request = { ...loadedState, status: 'loading' as const, requestId: 'current' };

  it('Возвращает начальное состояние, если состояние не передано', () => {
    expect(favoritesReducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('Сохраняет текущее состояние при неизвестном действии', () => {
    expect(favoritesReducer(loadedState, { type: 'unknown' })).toBe(loadedState);
  });

  it.each([AuthorizationStatus.NoAuth, AuthorizationStatus.Unknown])('Очищает все данные сессии при статусе %s', (status) => {
    expect(favoritesReducer({ ...loadedState, pendingIds: [offer.id] }, requireAuthorization(status))).toEqual(initialState);
    expect(loadedState.offers).toEqual([favoriteOffer]);
  });

  it('Сохраняет избранное для авторизованного пользователя', () => {
    expect(favoritesReducer(loadedState, requireAuthorization(AuthorizationStatus.Auth))).toBe(loadedState);
  });

  it('Начинает загрузку и сохраняет ранее загруженный список', () => {
    expect(favoritesReducer(loadedState, fetchFavoritesAction.pending('current', undefined))).toEqual(request);
  });

  it('Заменяет список при успешном завершении текущего запроса', () => {
    expect(favoritesReducer(request, fetchFavoritesAction.fulfilled([], 'current', undefined)))
      .toEqual({ ...request, offers: [], status: 'loaded' });
  });

  it('Игнорирует ответ на предыдущий запрос', () => {
    expect(favoritesReducer(request, fetchFavoritesAction.fulfilled([], 'old', undefined))).toBe(request);
  });

  it('Фиксирует ошибку загрузки и сохраняет ранее загруженный список', () => {
    const action = fetchFavoritesAction.rejected(new Error('Failed'), 'current', undefined);
    expect(favoritesReducer(request, action)).toEqual({ ...request, status: 'error' });
  });

  it('Игнорирует ошибку предыдущего запроса', () => {
    const action = fetchFavoritesAction.rejected(new Error('Failed'), 'old', undefined);
    expect(favoritesReducer(request, action)).toBe(request);
  });

  it('Устанавливает признак ожидания изменения избранного', () => {
    const action = changeFavoriteAction.pending('change', { offerId: offer.id, isFavorite: true });
    expect(favoritesReducer(initialState, action).pendingIds).toEqual([offer.id]);
  });

  it('Добавляет предложение в избранное, снимает признак ожидания и увеличивает версию списка', () => {
    const state = { ...initialState, pendingIds: [offer.id, 'other'] };
    const action = changeFavoriteAction.fulfilled(favoriteOffer, 'change', { offerId: offer.id, isFavorite: true });
    expect(favoritesReducer(state, action)).toEqual({ ...state, offers: [favoriteOffer], pendingIds: ['other'], revision: 1 });
    expect(state.offers).toEqual([]);
  });

  it('Обновляет существующее избранное предложение без добавления дубликата', () => {
    const updatedOffer = { ...favoriteOffer, price: 200 };
    const action = changeFavoriteAction.fulfilled(updatedOffer, 'change', { offerId: offer.id, isFavorite: true });
    expect(favoritesReducer(loadedState, action).offers).toEqual([updatedOffer]);
  });

  it('Удаляет из избранного только указанное предложение', () => {
    const otherFavorite = { ...favoriteOffer, id: 'other' };
    const state = { ...loadedState, offers: [favoriteOffer, otherFavorite], pendingIds: [offer.id] };
    const action = changeFavoriteAction.fulfilled(offer, 'change', { offerId: offer.id, isFavorite: false });
    const result = favoritesReducer(state, action);
    expect(result.offers).toEqual([otherFavorite]);
    expect(result.pendingIds).toEqual([]);
    expect(result.revision).toBe(state.revision + 1);
  });

  it('Снимает признак ожидания после ошибки и сохраняет избранное и версию списка', () => {
    const state = { ...loadedState, pendingIds: [offer.id, 'other'] };
    const action = changeFavoriteAction.rejected(new Error('Failed'), 'change', { offerId: offer.id, isFavorite: false });
    expect(favoritesReducer(state, action)).toEqual({ ...state, pendingIds: ['other'] });
  });
});
