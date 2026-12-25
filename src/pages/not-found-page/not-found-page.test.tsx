import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import NotFoundPage from './not-found-page';

describe('Отрисовка страницы 404', () => {
  it('Возвращает на главную страницу при нажатии на ссылку', async () => {
    render(<MemoryRouter initialEntries={['/404']}><Routes><Route path="/404" element={<NotFoundPage />} /><Route path="/" element={<h1>Главная страница</h1>} /></Routes></MemoryRouter>);
    await userEvent.click(screen.getByRole('link', { name: 'Back to Home page' }));
    expect(screen.getByRole('heading', { name: 'Главная страница' })).toBeInTheDocument();
  });

  it('Отображает сообщение 404 и ссылку на главную страницу', () => {
    render(<MemoryRouter><NotFoundPage /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: '404 Not Found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Home page' })).toHaveAttribute('href', '/');
  });
});
