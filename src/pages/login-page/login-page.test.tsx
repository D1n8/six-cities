import { screen } from '@testing-library/react';
import { renderWithProviders } from '../../test-utils/render';
import LoginPage from './login-page';

describe('Отрисовка страницы входа', () => {
  it('Отображает форму входа с подписанными пустыми полями', () => {
    renderWithProviders(<LoginPage />);
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByLabelText('E-mail')).toHaveValue('');
    expect(screen.getByLabelText('E-mail')).toHaveAttribute('type', 'email');
    expect(screen.getByLabelText('E-mail')).toBeRequired();
    expect(screen.getByLabelText('Password')).toHaveValue('');
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
    expect(screen.getByLabelText('Password')).toBeRequired();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeEnabled();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('Отображает логотип со ссылкой на главную страницу', () => {
    renderWithProviders(<LoginPage />);
    expect(screen.getByRole('link', { name: '6 cities logo' })).toHaveAttribute('href', '/');
  });
});
