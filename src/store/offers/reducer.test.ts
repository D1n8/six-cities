import { AuthorizationStatus, CITIES } from '../../consts';
import { favoriteOffer, nearbyOffer, offer } from '../../test-utils/fixtures';
import { changeCity, loadOffers, requireAuthorization } from '../action';
import { changeFavoriteAction, fetchFavoritesAction, fetchOffersAction } from '../api-actions';
import { offersReducer } from './reducer';

describe('Редьюсер списка предложений', () => {
  const initialState = { city: CITIES[0], offers: [], isOffersLoading: true, hasOffersLoadingError: false };
  const loadedState = { ...initialState, offers: [offer, nearbyOffer], isOffersLoading: false };

  it('Начинает с Парижа, пустого списка и включённой загрузки', () => {
    expect(offersReducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('Сохраняет текущее состояние при неизвестном действии', () => {
    expect(offersReducer(loadedState, { type: 'unknown' })).toBe(loadedState);
  });

  it('Меняет город, сохраняя предложения и предыдущее состояние', () => {
    const result = offersReducer(loadedState, changeCity(CITIES[3]));
    expect(result.city).toEqual(CITIES[3]);
    expect(result.offers).toBe(loadedState.offers);
    expect(loadedState.city.title).toBe('Paris');
  });

  it.each([{ offers: [offer, nearbyOffer] }, { offers: [] }])('Заменяет полный список предложений', ({ offers }) => {
    const result = offersReducer(loadedState, loadOffers(offers));
    expect(result.offers).toEqual(offers);
    expect(result.city).toEqual(loadedState.city);
  });

  it.each([AuthorizationStatus.NoAuth, AuthorizationStatus.Unknown])('Снимает отметки избранного при статусе %s', (status) => {
    const result = offersReducer(loadedState, requireAuthorization(status));
    expect(result.offers.every((item) => !item.isFavorite)).toBe(true);
    expect(loadedState.offers[1].isFavorite).toBe(true);
  });

  it('Сохраняет избранное, если пользователь авторизован', () => {
    expect(offersReducer(loadedState, requireAuthorization(AuthorizationStatus.Auth))).toBe(loadedState);
  });

  it('Синхронизирует отметки избранного со списком с сервера', () => {
    const action = fetchFavoritesAction.fulfilled([favoriteOffer], 'favorites', undefined);
    const result = offersReducer(loadedState, action);
    expect(result.offers.map((item) => item.isFavorite)).toEqual([true, false]);
  });

  it('Снимает все отметки избранного при пустом списке с сервера', () => {
    const result = offersReducer(loadedState, fetchFavoritesAction.fulfilled([], 'favorites', undefined));
    expect(result.offers.every((item) => !item.isFavorite)).toBe(true);
  });

  it.each([true, false])('Устанавливает отметку избранного %s у соответствующего предложения', (isFavorite) => {
    const response = { ...offer, isFavorite };
    const action = changeFavoriteAction.fulfilled(response, 'change', { offerId: offer.id, isFavorite });
    const result = offersReducer(loadedState, action);
    expect(result.offers[0].isFavorite).toBe(isFavorite);
    expect(result.offers[1]).toBe(loadedState.offers[1]);
  });

  it('Игнорирует изменение избранного для предложения вне списка', () => {
    const action = changeFavoriteAction.fulfilled({ ...offer, id: 'other' }, 'change', { offerId: 'other', isFavorite: true });
    expect(offersReducer(loadedState, action)).toBe(loadedState);
  });

  it('Начинает загрузку и очищает предыдущую ошибку', () => {
    const result = offersReducer({ ...loadedState, hasOffersLoadingError: true }, fetchOffersAction.pending('load', undefined));
    expect(result).toEqual({ ...loadedState, isOffersLoading: true, hasOffersLoadingError: false });
  });

  it('Завершает загрузку после успеха и сохраняет загруженные предложения', () => {
    expect(offersReducer({ ...loadedState, isOffersLoading: true }, fetchOffersAction.fulfilled(undefined, 'load', undefined)))
      .toEqual(loadedState);
  });

  it('Завершает загрузку и фиксирует ошибку запроса', () => {
    const result = offersReducer(initialState, fetchOffersAction.rejected(new Error('Network error'), 'load', undefined));
    expect(result.isOffersLoading).toBe(false);
    expect(result.hasOffersLoadingError).toBe(true);
  });
});
