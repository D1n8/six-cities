import { AuthorizationStatus } from '../../consts';
import { favoriteOffer, nearbyOffer, offer, offerPageData, review } from '../../test-utils/fixtures';
import { requireAuthorization } from '../action';
import { changeFavoriteAction, fetchFavoritesAction, fetchOfferAction, postReviewAction } from '../api-actions';
import { offerReducer } from './reducer';

describe('Редьюсер страницы предложения', () => {
  const initialState = { id: null, requestId: null, status: 'idle' as const, data: null };
  const loadedState = { id: offer.id, requestId: 'current', status: 'loaded' as const, data: offerPageData };

  it('Возвращает начальное состояние, если состояние не передано', () => {
    expect(offerReducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('Сохраняет текущее состояние при неизвестном действии', () => {
    expect(offerReducer(loadedState, { type: 'unknown' })).toBe(loadedState);
  });

  it.each([AuthorizationStatus.NoAuth, AuthorizationStatus.Unknown])('Снимает отметки избранного у выбранного и соседних предложений при статусе %s', (status) => {
    const state = { ...loadedState, data: { ...offerPageData, offer: { ...offerPageData.offer, isFavorite: true } } };
    const result = offerReducer(state, requireAuthorization(status));
    expect(result.data?.offer.isFavorite).toBe(false);
    expect(result.data?.nearbyOffers[0].isFavorite).toBe(false);
    expect(state.data.offer.isFavorite).toBe(true);
    expect(state.data.nearbyOffers[0].isFavorite).toBe(true);
  });

  it('Сохраняет отметки избранного при успешной авторизации', () => {
    expect(offerReducer(loadedState, requireAuthorization(AuthorizationStatus.Auth))).toBe(loadedState);
  });

  it('Синхронизирует выбранное и соседние предложения со списком избранного', () => {
    const action = fetchFavoritesAction.fulfilled([favoriteOffer], 'favorites', undefined);
    const result = offerReducer(loadedState, action);
    expect(result.data?.offer.isFavorite).toBe(true);
    expect(result.data?.nearbyOffers[0].isFavorite).toBe(false);
  });

  it('Обновляет отметку избранного у выбранного предложения', () => {
    const action = changeFavoriteAction.fulfilled(favoriteOffer, 'change', { offerId: offer.id, isFavorite: true });
    const result = offerReducer(loadedState, action);
    expect(result.data?.offer.isFavorite).toBe(true);
    expect(result.data?.nearbyOffers).toBe(loadedState.data.nearbyOffers);
  });

  it('Обновляет соседнее предложение и сохраняет выбранное предложение', () => {
    const action = changeFavoriteAction.fulfilled({ ...nearbyOffer, isFavorite: false }, 'change', { offerId: nearbyOffer.id, isFavorite: false });
    const result = offerReducer(loadedState, action);
    expect(result.data?.nearbyOffers[0].isFavorite).toBe(false);
    expect(result.data?.offer).toBe(loadedState.data.offer);
  });

  it('Игнорирует изменение избранного для постороннего предложения', () => {
    const action = changeFavoriteAction.fulfilled({ ...favoriteOffer, id: 'other' }, 'change', { offerId: 'other', isFavorite: true });
    expect(offerReducer(loadedState, action)).toBe(loadedState);
  });

  it('Обрабатывает действия с сессией и избранным до загрузки предложения', () => {
    const actions = [
      requireAuthorization(AuthorizationStatus.NoAuth),
      fetchFavoritesAction.fulfilled([favoriteOffer], 'favorites', undefined),
      changeFavoriteAction.fulfilled(favoriteOffer, 'change', { offerId: offer.id, isFavorite: true }),
      postReviewAction.fulfilled(review, 'comment', { offerId: offer.id, comment: review.comment, rating: 5 }),
    ];
    actions.forEach((action) => expect(offerReducer(initialState, action)).toBe(initialState));
  });

  it('Очищает данные предыдущего предложения при начале нового запроса', () => {
    const result = offerReducer(loadedState, fetchOfferAction.pending('next-request', 'next-offer'));
    expect(result).toEqual({ id: 'next-offer', requestId: 'next-request', status: 'loading', data: null });
    expect(loadedState.data).toEqual(offerPageData);
  });

  it('Сохраняет подробности, соседние предложения и отзывы из текущего запроса', () => {
    const state = offerReducer(initialState, fetchOfferAction.pending('current', offer.id));
    expect(offerReducer(state, fetchOfferAction.fulfilled(offerPageData, 'current', offer.id))).toEqual(loadedState);
  });

  it('Игнорирует успешный ответ на устаревший запрос', () => {
    const action = fetchOfferAction.fulfilled(offerPageData, 'old', 'old-offer');
    expect(offerReducer(loadedState, action)).toBe(loadedState);
  });

  it.each(['not-found', 'error'] as const)('Фиксирует ошибку текущего запроса: %s', (reason) => {
    const state = offerReducer(initialState, fetchOfferAction.pending('current', offer.id));
    const action = fetchOfferAction.rejected(null, 'current', offer.id, reason);
    expect(offerReducer(state, action)).toEqual({ ...state, status: reason });
  });

  it('Фиксирует ошибку, если отклонённое действие не содержит данных', () => {
    const state = offerReducer(initialState, fetchOfferAction.pending('current', offer.id));
    const action = fetchOfferAction.rejected(new Error('Failed'), 'current', offer.id);
    expect(offerReducer(state, action).status).toBe('error');
  });

  it('Игнорирует ошибку устаревшего запроса', () => {
    const action = fetchOfferAction.rejected(null, 'old', 'old-offer', 'not-found');
    expect(offerReducer(loadedState, action)).toBe(loadedState);
  });

  it('Добавляет новый отзыв в начало и не изменяет предыдущий список', () => {
    const newReview = { ...review, id: 'new-review', comment: 'Another review' };
    const action = postReviewAction.fulfilled(newReview, 'comment', { offerId: offer.id, comment: newReview.comment, rating: 5 });
    const result = offerReducer(loadedState, action);
    expect(result.data?.reviews).toEqual([newReview, review]);
    expect(loadedState.data.reviews).toEqual([review]);
  });

  it('Игнорирует запоздавший отзыв для другого предложения', () => {
    const action = postReviewAction.fulfilled(review, 'comment', { offerId: 'other', comment: review.comment, rating: 5 });
    expect(offerReducer(loadedState, action)).toBe(loadedState);
  });
});
