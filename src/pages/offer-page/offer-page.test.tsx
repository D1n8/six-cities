import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { AuthorizationStatus } from '../../consts';
import { requireAuthorization } from '../../store/action';
import { nearbyOffer, offer, offerDetails, offerPageData, review } from '../../test-utils/fixtures';
import { createApiStore, pendingResponse, renderWithApi } from '../../test-utils/integration';
import type { OfferPageData, Point } from '../../types';
import OfferPage from './offer-page';

vi.mock('../../entities/map/ui', () => {
  function MapStub({ points }: { points: (Point & { id: string })[] }) {
    return <div data-testid="map" data-points={points.map((point) => point.id).join(',')} />;
  }
  return { default: MapStub };
});

describe('Страница предложения', () => {
  let environment: ReturnType<typeof createApiStore>;
  beforeEach(() => {
    localStorage.clear();
    environment = createApiStore();
  });
  afterEach(() => {
    environment.adapter.restore();
    localStorage.clear();
  });

  function mockOffer(id = offer.id, data: OfferPageData = offerPageData) {
    environment.adapter.onGet(`/offers/${id}`).reply(200, data.offer);
    environment.adapter.onGet(`/offers/${id}/nearby`).reply(200, data.nearbyOffers);
    environment.adapter.onGet(`/comments/${id}`).reply(200, data.reviews);
  }

  function renderPage() {
    return renderWithApi(
      <Routes>
        <Route path="/offer/:id" element={<OfferPage />} />
        <Route path="/404" element={<h1>Страница 404</h1>} />
        <Route path="/" element={<h1>Главная страница</h1>} />
      </Routes>, environment, `/offer/${offer.id}`,
    );
  }

  it('Загружает сведения, соседние предложения и отзывы, показывая спиннер до ответа', async () => {
    mockOffer();
    const pending = pendingResponse();
    environment.adapter.onGet(`/offers/${offer.id}`).reply(() => pending.response);
    renderPage();
    expect(screen.getByRole('status')).toBeInTheDocument();
    await act(async () => {
      pending.resolve([200, offerDetails]);
      await pending.response;
    });
    expect(await screen.findByRole('heading', { name: offer.title })).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByText(offerDetails.description)).toBeInTheDocument();
    expect(screen.getByText(offerDetails.host.name)).toBeInTheDocument();
    offerDetails.goods.forEach((good) => expect(screen.getByText(good)).toBeInTheDocument());
    expect(screen.getAllByRole('img', { name: offer.title })).toHaveLength(offerDetails.images.length);
    expect(screen.getByText(review.comment)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: nearbyOffer.title })).toBeInTheDocument();
    expect(screen.getByTestId('map')).toHaveAttribute('data-points', `${offer.id},${nearbyOffer.id}`);
    expect(environment.adapter.history.get.map((request) => request.url)).toEqual([`/offers/${offer.id}`, `/offers/${offer.id}/nearby`, `/comments/${offer.id}`]);
  });

  it.each([AuthorizationStatus.Auth, AuthorizationStatus.NoAuth])('Показывает форму отзыва в зависимости от авторизации: %s', async (status) => {
    environment.store.dispatch(requireAuthorization(status));
    mockOffer();
    renderPage();
    await screen.findByRole('heading', { name: offer.title });
    expect(screen.queryByLabelText('Your review') !== null).toBe(status === AuthorizationStatus.Auth);
  });

  it('Перенаправляет на страницу 404 при отсутствии предложения', async () => {
    mockOffer();
    environment.adapter.onGet(`/offers/${offer.id}`).reply(404);
    renderPage();
    expect(await screen.findByRole('heading', { name: 'Страница 404' })).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('Показывает сообщение об ошибке сервера', async () => {
    mockOffer();
    environment.adapter.onGet(`/offers/${offer.id}`).networkError();
    renderPage();
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load offer');
    expect(screen.queryByRole('heading', { name: offer.title })).not.toBeInTheDocument();
  });

  it('Загружает другое предложение при переходе по карточке соседнего жилья', async () => {
    mockOffer();
    mockOffer(nearbyOffer.id, { offer: { ...offerDetails, ...nearbyOffer }, nearbyOffers: [], reviews: [] });
    renderPage();
    await screen.findByRole('heading', { name: offer.title });
    await userEvent.click(screen.getByRole('link', { name: nearbyOffer.title }));
    expect(await screen.findByRole('heading', { level: 1, name: nearbyOffer.title })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: offer.title })).not.toBeInTheDocument();
    expect(screen.queryByText(review.comment)).not.toBeInTheDocument();
    expect(screen.getByTestId('map')).toHaveAttribute('data-points', nearbyOffer.id);
    expect(environment.adapter.history.get).toHaveLength(6);
  });

  it('Показывает новый отзыв после отправки формы', async () => {
    environment.store.dispatch(requireAuthorization(AuthorizationStatus.Auth));
    mockOffer();
    const newReview = { ...review, id: 'new-review', comment: 'A new review about a very comfortable apartment in a beautiful city.' };
    environment.adapter.onPost(`/comments/${offer.id}`).reply(200, newReview);
    renderPage();
    await screen.findByLabelText('Your review');
    await userEvent.click(screen.getByTitle('perfect'));
    await userEvent.type(screen.getByLabelText('Your review'), newReview.comment);
    await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(await screen.findByText(newReview.comment)).toBeInTheDocument();
    expect(screen.getByLabelText('Your review')).toHaveValue('');
    expect(screen.getByRole('heading', { name: /Reviews/ })).toHaveTextContent('2');
  });

  it('Отменяет незавершённые запросы при уходе со страницы', async () => {
    mockOffer();
    const pending = pendingResponse();
    environment.adapter.onGet(`/offers/${offer.id}`).reply(() => pending.response);
    const { unmount } = renderPage();
    const signal = environment.adapter.history.get[0].signal;
    expect(signal?.aborted).toBe(false);
    unmount();
    expect(signal?.aborted).toBe(true);
    await act(async () => {
      pending.resolve([200, offerDetails]);
      await pending.response;
    });
    expect(environment.store.getState().offer.data).toBeNull();
  });

  it('Открывает главную страницу при нажатии на логотип', async () => {
    mockOffer();
    renderPage();
    await userEvent.click(await screen.findByRole('link', { name: '6 cities logo' }));
    expect(screen.getByRole('heading', { name: 'Главная страница' })).toBeInTheDocument();
  });
});
