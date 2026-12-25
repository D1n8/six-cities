import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { offer } from '../../../../test-utils/fixtures';
import { renderWithProviders } from '../../../../test-utils/render';
import OfferCard from './offer-card';

describe('Отрисовка карточки предложения', () => {
  it('Передаёт идентификатор при наведении и сбрасывает его при уходе курсора', async () => {
    const onHover = vi.fn();
    renderWithProviders(<OfferCard offer={offer} setActiveOfferId={onHover} />);
    await userEvent.hover(screen.getByRole('article'));
    expect(onHover).toHaveBeenLastCalledWith(offer.id);
    await userEvent.unhover(screen.getByRole('article'));
    expect(onHover).toHaveBeenLastCalledWith(null);
    expect(onHover).toHaveBeenCalledTimes(2);
  });

  it.each([offer.title, 'Place image'])('Открывает предложение по ссылке %s', async (name) => {
    renderWithProviders(<Routes><Route path="/" element={<OfferCard offer={offer} />} /><Route path="/offer/:id" element={<h1>Страница предложения</h1>} /></Routes>);
    await userEvent.click(screen.getByRole('link', { name }));
    expect(screen.getByRole('heading', { name: 'Страница предложения' })).toBeInTheDocument();
  });

  it('Отображает данные предложения и ссылки на страницу с подробностями', () => {
    renderWithProviders(<OfferCard offer={offer} />);
    expect(screen.getByRole('heading', { name: offer.title })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: offer.title })).toHaveAttribute('href', `/offer/${offer.id}`);
    expect(screen.getByRole('img', { name: 'Place image' })).toHaveAttribute('src', offer.previewImage);
    expect(screen.getByText(`€${offer.price}`)).toBeInTheDocument();
    expect(screen.getByText(offer.type)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'To bookmarks' })).toBeInTheDocument();
  });

  it.each([true, false])('Отображает премиальную отметку только при премиальном статусе %s', (isPremium) => {
    renderWithProviders(<OfferCard offer={{ ...offer, isPremium }} />);
    expect(screen.queryByText('Premium') !== null).toBe(isPremium);
  });

  it('Отображает вариант карточки соседнего предложения', () => {
    renderWithProviders(<OfferCard offer={offer} isNear />);
    expect(screen.getByRole('article')).toHaveClass('near-places__card');
  });
});
