import { screen } from '@testing-library/react';
import { offer } from '../../../../test-utils/fixtures';
import { renderWithProviders } from '../../../../test-utils/render';
import OfferCard from './offer-card';

describe('Отрисовка карточки предложения', () => {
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
