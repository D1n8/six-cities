import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { nearbyOffer, offer, offerDetails, offerPageData, review } from '../test-utils/fixtures';
import { loadOffers } from './action';
import { fetchOfferAction, fetchOffersAction } from './api-actions';

describe('Асинхронные операции без хранилища токена', () => {
  const api = axios.create();
  const adapter = new MockAdapter(api);

  afterEach(() => adapter.reset());
  afterAll(() => adapter.restore());

  describe('Загрузка списка предложений', () => {
    it.each([{ offers: [offer, nearbyOffer] }, { offers: [] }])('Передаёт полный список с сервера и завершает загрузку', async ({ offers }) => {
      adapter.onGet('/offers').reply(200, offers);
      const dispatch = vi.fn();
      const result = await fetchOffersAction()(dispatch, () => undefined, api);
      expect(adapter.history.get.map((request) => request.url)).toEqual(['/offers']);
      expect(dispatch).toHaveBeenNthCalledWith(1, expect.objectContaining({ type: fetchOffersAction.pending.type }));
      expect(dispatch).toHaveBeenNthCalledWith(2, loadOffers(offers));
      expect(dispatch).toHaveBeenNthCalledWith(3, expect.objectContaining({ type: fetchOffersAction.fulfilled.type }));
      expect(fetchOffersAction.fulfilled.match(result)).toBe(true);
    });

    it('Отклоняет неудачный запрос к серверу и сохраняет список предложений', async () => {
      adapter.onGet('/offers').reply(500);
      const dispatch = vi.fn();
      const result = await fetchOffersAction()(dispatch, () => undefined, api);
      expect(fetchOffersAction.rejected.match(result)).toBe(true);
      expect(dispatch).toHaveBeenCalledTimes(2);
      expect(dispatch).not.toHaveBeenCalledWith(expect.objectContaining({ type: loadOffers.type }));
    });

    it('Отклоняет запрос при сетевой ошибке', async () => {
      adapter.onGet('/offers').networkError();
      const result = await fetchOffersAction()(vi.fn(), () => undefined, api);
      expect(fetchOffersAction.rejected.match(result)).toBe(true);
    });
  });

  describe('Загрузка страницы предложения', () => {
    const paths = [`/offers/${offer.id}`, `/offers/${offer.id}/nearby`, `/comments/${offer.id}`];

    beforeEach(() => {
      adapter.onGet(paths[0]).reply(200, offerDetails);
      adapter.onGet(paths[1]).reply(200, [nearbyOffer]);
      adapter.onGet(paths[2]).reply(200, [review]);
    });

    it('Запрашивает выбранное предложение, соседние предложения и комментарии', async () => {
      const dispatch = vi.fn();
      const result = await fetchOfferAction(offer.id)(dispatch, () => undefined, api);
      expect(adapter.history.get.map((request) => request.url).sort()).toEqual([...paths].sort());
      expect(result.payload).toEqual(offerPageData);
      expect(fetchOfferAction.fulfilled.match(result)).toBe(true);
      expect(dispatch).toHaveBeenNthCalledWith(1, expect.objectContaining({ type: fetchOfferAction.pending.type }));
      expect(dispatch).toHaveBeenNthCalledWith(2, expect.objectContaining({ type: fetchOfferAction.fulfilled.type, payload: offerPageData }));
    });

    it.each([0, 1, 2])('Возвращает состояние отсутствия предложения, если ресурс %i не найден', async (index) => {
      adapter.onGet(paths[index]).reply(404);
      const result = await fetchOfferAction(offer.id)(vi.fn(), () => undefined, api);
      expect(fetchOfferAction.rejected.match(result)).toBe(true);
      expect(result.payload).toBe('not-found');
    });

    it.each([0, 1, 2])('Возвращает ошибку загрузки при сбое ресурса %i', async (index) => {
      adapter.onGet(paths[index]).reply(500);
      const result = await fetchOfferAction(offer.id)(vi.fn(), () => undefined, api);
      expect(fetchOfferAction.rejected.match(result)).toBe(true);
      expect(result.payload).toBe('error');
    });

    it('Возвращает ошибку загрузки при недоступности сети', async () => {
      adapter.onGet(paths[0]).networkError();
      const result = await fetchOfferAction(offer.id)(vi.fn(), () => undefined, api);
      expect(fetchOfferAction.rejected.match(result)).toBe(true);
      expect(result.payload).toBe('error');
    });
  });
});
