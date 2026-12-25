import { configureStore } from '@reduxjs/toolkit';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import App from './app';
import { AuthorizationStatus } from './consts';
import type { RootState } from './store';
import { reducer } from './store/reducer';
import { user } from './test-utils/fixtures';
import { makeState } from './test-utils/state';

vi.mock('./pages/main-page', () => ({ default: () => <h1>Main page</h1> }));
vi.mock('./pages/offer-page', () => ({ default: () => <h1>Offer page</h1> }));
vi.mock('./pages/favorites-page', () => ({ default: () => <h1>Favorites page</h1> }));

function renderAt(path: string, state: RootState = makeState()) {
  window.history.replaceState(null, '', path);
  const store = configureStore({ reducer, preloadedState: state });
  return render(<Provider store={store}><App /></Provider>);
}

describe('Маршрутизация приложения', () => {
  afterEach(() => window.history.replaceState(null, '', '/'));

  it('Показывает спиннер, пока загружаются предложения', () => {
    const state = makeState();
    state.offers = { ...state.offers, isOffersLoading: true };
    renderAt('/', state);
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Main page' })).not.toBeInTheDocument();
  });

  it('Показывает сообщение при ошибке загрузки предложений', () => {
    const state = makeState();
    state.offers = { ...state.offers, hasOffersLoadingError: true };
    renderAt('/', state);
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load offers');
    expect(screen.queryByRole('heading', { name: 'Main page' })).not.toBeInTheDocument();
  });

  it('Отображает главную страницу по маршруту /', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { name: 'Main page' })).toBeInTheDocument();
  });

  it('Отображает страницу входа для гостя по маршруту /login', () => {
    renderAt('/login');
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
  });

  it.each([AuthorizationStatus.NoAuth, AuthorizationStatus.Auth])('Отображает выбранное предложение при статусе %s', (authorizationStatus) => {
    renderAt('/offer/offer-1', makeState({ user: { authorizationStatus, user: authorizationStatus === AuthorizationStatus.Auth ? user : null } }));
    expect(screen.getByRole('heading', { name: 'Offer page' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/offer/offer-1');
  });

  it('Отображает страницу избранного для авторизованного пользователя', () => {
    renderAt('/favorites', makeState({ user: { authorizationStatus: AuthorizationStatus.Auth, user } }));
    expect(screen.getByRole('heading', { name: 'Favorites page' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/favorites');
  });

  it('Перенаправляет гостя со страницы избранного на страницу входа', () => {
    renderAt('/favorites');
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
  });

  it('Перенаправляет авторизованного пользователя со страницы входа на главную', () => {
    renderAt('/login', makeState({ user: { authorizationStatus: AuthorizationStatus.Auth, user } }));
    expect(screen.getByRole('heading', { name: 'Main page' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
  });

  it.each(['/404', '/unknown-page', '/offer'])('Отображает страницу 404 по маршруту %s', (path) => {
    renderAt(path);
    expect(screen.getByRole('heading', { name: '404 Not Found' })).toBeInTheDocument();
  });

  it('Ожидает проверки авторизации перед отображением защищённой страницы', () => {
    renderAt('/favorites', makeState({ user: { authorizationStatus: AuthorizationStatus.Unknown, user: null } }));
    expect(screen.getByRole('status')).toHaveTextContent('Loading offers...');
    expect(screen.queryByRole('heading', { name: 'Favorites page' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Sign in' })).not.toBeInTheDocument();
    expect(window.location.pathname).toBe('/favorites');
  });
});
