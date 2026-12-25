import { act, screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { AuthorizationStatus } from '../../consts';
import { requireAuthorization } from '../../store/action';
import { createApiStore, renderWithApi } from '../../test-utils/integration';
import { makeState } from '../../test-utils/state';
import PrivateRoute from './private-route';

describe('Приватный маршрут', () => {
  const content = (
    <Routes>
      <Route path="/private" element={<PrivateRoute><h1>Закрытая страница</h1></PrivateRoute>} />
      <Route path="/login" element={<h1>Вход</h1>} />
    </Routes>
  );

  it('Отображает дочерний компонент авторизованному пользователю', () => {
    const state = makeState();
    state.user.authorizationStatus = AuthorizationStatus.Auth;
    const environment = createApiStore(state);
    renderWithApi(content, environment, '/private');
    expect(screen.getByRole('heading', { name: 'Закрытая страница' })).toBeInTheDocument();
    environment.adapter.restore();
  });

  it('Перенаправляет гостя на страницу входа', () => {
    const environment = createApiStore();
    renderWithApi(content, environment, '/private');
    expect(screen.getByRole('heading', { name: 'Вход' })).toBeInTheDocument();
    environment.adapter.restore();
  });

  it.each([AuthorizationStatus.Auth, AuthorizationStatus.NoAuth])('Ожидает проверки авторизации и обрабатывает итоговый статус %s', (status) => {
    const state = makeState();
    state.user.authorizationStatus = AuthorizationStatus.Unknown;
    const environment = createApiStore(state);
    renderWithApi(content, environment, '/private');
    expect(screen.getByRole('status')).toBeInTheDocument();
    act(() => {
      environment.store.dispatch(requireAuthorization(status));
    });
    expect(screen.getByRole('heading', { name: status === AuthorizationStatus.Auth ? 'Закрытая страница' : 'Вход' })).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    environment.adapter.restore();
  });

  it('Закрывает страницу, если пользователь потерял авторизацию', () => {
    const state = makeState();
    state.user.authorizationStatus = AuthorizationStatus.Auth;
    const environment = createApiStore(state);
    renderWithApi(content, environment, '/private');
    act(() => {
      environment.store.dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
    });
    expect(screen.getByRole('heading', { name: 'Вход' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Закрытая страница' })).not.toBeInTheDocument();
    environment.adapter.restore();
  });

  it('Использует явно заданный маршрут перенаправления', () => {
    const environment = createApiStore();
    renderWithApi(<Routes><Route path="/private" element={<PrivateRoute redirectTo="/other"><p>Секрет</p></PrivateRoute>} /><Route path="/other" element={<h1>Другая страница</h1>} /></Routes>, environment, '/private');
    expect(screen.getByRole('heading', { name: 'Другая страница' })).toBeInTheDocument();
    environment.adapter.restore();
  });
});
