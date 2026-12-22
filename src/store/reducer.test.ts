import { AuthorizationStatus, CITIES } from '../consts';
import { favoriteOffer, offer, offerPageData, review, user } from '../test-utils/fixtures';
import { changeCity, loadOffers, requireAuthorization, setUser } from './action';
import { changeFavoriteAction, fetchFavoritesAction, fetchOfferAction, postReviewAction } from './api-actions';
import { reducer } from './reducer';

describe('Корневой редьюсер', () => {
  it('Инициализирует все четыре предметные области', () => {
    const state = reducer(undefined, { type: 'unknown' });
    expect(Object.keys(state).sort()).toEqual(['favorites', 'offer', 'offers', 'user']);
    expect(state.offers.city.title).toBe('Paris');
    expect(state.user.authorizationStatus).toBe(AuthorizationStatus.Unknown);
    expect(state.offer.status).toBe('idle');
    expect(state.favorites.status).toBe('idle');
  });

  it('Сохраняет все предметные области при неизвестном действии', () => {
    const state = reducer(undefined, { type: 'unknown' });
    expect(reducer(state, { type: 'another-action' })).toBe(state);
  });

  it('Обновляет город и сохраняет остальные предметные области', () => {
    const state = reducer(undefined, { type: 'unknown' });
    const result = reducer(state, changeCity(CITIES[3]));
    expect(result.offers.city.title).toBe('Amsterdam');
    expect(result.user).toBe(state.user);
    expect(result.offer).toBe(state.offer);
    expect(result.favorites).toBe(state.favorites);
    expect(state.offers.city.title).toBe('Paris');
  });

  it('Синхронизирует изменение избранного во всех представлениях предложения', () => {
    let state = reducer(undefined, loadOffers([offer]));
    state = reducer(state, fetchOfferAction.pending('current', offer.id));
    state = reducer(state, fetchOfferAction.fulfilled(offerPageData, 'current', offer.id));
    const action = changeFavoriteAction.fulfilled(favoriteOffer, 'change', { offerId: offer.id, isFavorite: true });
    const result = reducer(state, action);
    expect(result.offers.offers[0].isFavorite).toBe(true);
    expect(result.offer.data?.offer.isFavorite).toBe(true);
    expect(result.favorites.offers).toEqual([favoriteOffer]);
    expect(result.user).toBe(state.user);
  });

  it('Очищает данные пользователя и избранного во всех областях при выходе', () => {
    let state = reducer(undefined, loadOffers([favoriteOffer]));
    state = reducer(state, setUser(user));
    state = reducer(state, requireAuthorization(AuthorizationStatus.Auth));
    state = reducer(state, fetchOfferAction.pending('current', offer.id));
    state = reducer(state, fetchOfferAction.fulfilled(offerPageData, 'current', offer.id));
    state = reducer(state, fetchFavoritesAction.pending('favorites', undefined));
    state = reducer(state, fetchFavoritesAction.fulfilled([favoriteOffer], 'favorites', undefined));
    const result = reducer(state, requireAuthorization(AuthorizationStatus.NoAuth));
    expect(result.user).toEqual({ authorizationStatus: AuthorizationStatus.NoAuth, user: null });
    expect(result.favorites.offers).toEqual([]);
    expect(result.offers.offers[0].isFavorite).toBe(false);
    expect(result.offer.data?.offer.isFavorite).toBe(false);
    expect(state.favorites.offers).toEqual([favoriteOffer]);
  });

  it('Добавляет отзыв и сохраняет остальные предметные области', () => {
    let state = reducer(undefined, fetchOfferAction.pending('current', offer.id));
    state = reducer(state, fetchOfferAction.fulfilled(offerPageData, 'current', offer.id));
    const action = postReviewAction.fulfilled({ ...review, id: 'new-review' }, 'comment', { offerId: offer.id, comment: review.comment, rating: 5 });
    const result = reducer(state, action);
    expect(result.offer.data?.reviews).toHaveLength(2);
    expect(result.offers).toBe(state.offers);
    expect(result.user).toBe(state.user);
    expect(result.favorites).toBe(state.favorites);
  });
});
