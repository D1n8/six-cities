import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { AuthorizationStatus } from '../../consts';
import { favoriteOffer, user } from '../../test-utils/fixtures';
import { createApiStore, pendingResponse, renderWithApi } from '../../test-utils/integration';
import { makeState } from '../../test-utils/state';
import UserNav from './user-nav';

describe('Взаимодействие с навигацией пользователя', () => {
  let environment: ReturnType<typeof createApiStore>;
  beforeEach(() => {
    localStorage.clear();
    const state = makeState({ user: { authorizationStatus: AuthorizationStatus.Auth, user } });
    state.favorites = { ...state.favorites, offers: [favoriteOffer], status: 'loaded' };
    environment = createApiStore(state);
  });
  afterEach(() => {
    environment.adapter.restore();
    localStorage.clear();
  });

  it('Открывает страницу входа по ссылке гостя', async () => {
    environment.adapter.restore();
    environment = createApiStore();
    renderWithApi(<Routes><Route path="/" element={<UserNav />} /><Route path="/login" element={<h1>Вход</h1>} /></Routes>, environment);
    await userEvent.click(screen.getByRole('link', { name: 'Sign in' }));
    expect(screen.getByRole('heading', { name: 'Вход' })).toBeInTheDocument();
  });

  it('Открывает избранное по ссылке профиля', async () => {
    renderWithApi(<Routes><Route path="/" element={<UserNav />} /><Route path="/favorites" element={<h1>Избранное</h1>} /></Routes>, environment);
    await userEvent.click(screen.getByRole('link', { name: new RegExp(user.email) }));
    expect(screen.getByRole('heading', { name: 'Избранное' })).toBeInTheDocument();
  });

  it('Выходит из аккаунта, очищает избранное и показывает ссылку входа', async () => {
    environment.adapter.onDelete('/logout').reply(204);
    renderWithApi(<UserNav />, environment);
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('link', { name: 'Sign in' })).toBeInTheDocument();
    expect(environment.adapter.history.delete).toHaveLength(1);
    expect(environment.store.getState().user.user).toBeNull();
    expect(environment.store.getState().favorites.offers).toEqual([]);
  });

  it('Блокирует кнопку выхода до получения ответа', async () => {
    const pending = pendingResponse();
    environment.adapter.onDelete('/logout').reply(() => pending.response);
    renderWithApi(<UserNav />, environment);
    const button = screen.getByRole('button', { name: 'Sign out' });
    await userEvent.click(button);
    expect(button).toBeDisabled();
    await userEvent.click(button);
    expect(environment.adapter.history.delete).toHaveLength(1);
    await act(async () => {
      pending.resolve([204, null]);
      await pending.response;
    });
    await screen.findByRole('link', { name: 'Sign in' });
  });

  it('При ошибке выхода сохраняет аккаунт и позволяет повторить запрос', async () => {
    environment.adapter.onDelete('/logout').replyOnce(500);
    environment.adapter.onDelete('/logout').reply(204);
    renderWithApi(<UserNav />, environment);
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not sign out');
    expect(screen.getByText(user.email)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Sign out' })).toBeEnabled());
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    await screen.findByRole('link', { name: 'Sign in' });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
