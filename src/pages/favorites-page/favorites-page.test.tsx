import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { AuthorizationStatus, CITIES } from '../../consts';
import { favoriteOffer, offer, user } from '../../test-utils/fixtures';
import { createApiStore, pendingResponse, renderWithApi } from '../../test-utils/integration';
import { makeState } from '../../test-utils/state';
import FavoritesPage from './favorites-page';

describe('Страница избранного', () => {
  let environment: ReturnType<typeof createApiStore>;
  beforeEach(() => {
    localStorage.clear();
    environment = createApiStore(makeState({ user: { authorizationStatus: AuthorizationStatus.Auth, user } }));
  });
  afterEach(() => {
    environment.adapter.restore();
    localStorage.clear();
  });

  it('Показывает спиннер до загрузки и группирует полученные предложения по городам', async () => {
    const pending = pendingResponse();
    const secondOffer = { ...favoriteOffer, id: 'another-favorite', title: 'Cologne apartment', city: { ...offer.city, name: CITIES[1].title } };
    environment.adapter.onGet('/favorite').reply(() => pending.response);
    renderWithApi(<FavoritesPage />, environment, '/favorites');
    expect(screen.getByRole('status')).toBeInTheDocument();
    await act(async () => {
      pending.resolve([200, [favoriteOffer, secondOffer]]);
      await pending.response;
    });
    expect(await screen.findByRole('heading', { name: 'Saved listing' })).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'Paris' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: CITIES[1].title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: secondOffer.title })).toBeInTheDocument();
    expect(environment.store.getState().offers.offers).toEqual([]);
    expect(environment.adapter.history.get.map((request) => request.url)).toEqual(['/favorite']);
  });

  it('Показывает сообщение об отсутствии избранных предложений', async () => {
    environment.adapter.onGet('/favorite').reply(200, []);
    renderWithApi(<FavoritesPage />, environment, '/favorites');
    expect(await screen.findByText('Nothing yet saved')).toBeInTheDocument();
    expect(screen.queryAllByRole('article')).toHaveLength(0);
  });

  it('Показывает сообщение при ошибке загрузки', async () => {
    environment.adapter.onGet('/favorite').networkError();
    renderWithApi(<FavoritesPage />, environment, '/favorites');
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load favorites');
    expect(screen.queryByText('Nothing yet saved')).not.toBeInTheDocument();
  });

  it('Удаляет карточку и обновляет счётчик после снятия отметки избранного', async () => {
    environment.adapter.onGet('/favorite').reply(200, [favoriteOffer]);
    environment.adapter.onPost(`/favorite/${offer.id}/0`).reply(200, offer);
    const { container } = renderWithApi(<FavoritesPage />, environment, '/favorites');
    await userEvent.click(await screen.findByRole('button', { name: 'In bookmarks' }));
    expect(await screen.findByText('Nothing yet saved')).toBeInTheDocument();
    expect(screen.queryAllByRole('article')).toHaveLength(0);
    expect(container.querySelector('.header__favorite-count')).toHaveTextContent('0');
    expect(environment.store.getState().favorites.offers).toEqual([]);
  });

  it.each([0, 1])('Открывает главную страницу по логотипу с индексом %s', async (index) => {
    environment.adapter.onGet('/favorite').reply(200, []);
    renderWithApi(<Routes><Route path="/favorites" element={<FavoritesPage />} /><Route path="/" element={<h1>Главная страница</h1>} /></Routes>, environment, '/favorites');
    await waitFor(() => expect(screen.getAllByRole('link', { name: '6 cities logo' })).toHaveLength(2));
    await userEvent.click(screen.getAllByRole('link', { name: '6 cities logo' })[index]);
    expect(screen.getByRole('heading', { name: 'Главная страница' })).toBeInTheDocument();
  });
});
