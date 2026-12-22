import { screen } from '@testing-library/react';
import { favoriteOffer } from '../../../../test-utils/fixtures';
import { renderWithProviders } from '../../../../test-utils/render';
import FavoriteCard from './favorite-card';

describe('Отрисовка карточки избранного предложения', () => {
  it('Отображает данные сохранённого предложения и активную кнопку избранного', () => {
    renderWithProviders(<FavoriteCard offer={favoriteOffer} />);
    expect(screen.getByRole('heading', { name: favoriteOffer.title })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: favoriteOffer.title })).toHaveAttribute('src', favoriteOffer.previewImage);
    expect(screen.getByText(`€${favoriteOffer.price}`)).toBeInTheDocument();
    expect(screen.getByText(favoriteOffer.type)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'In bookmarks' })).toHaveAttribute('aria-pressed', 'true');
    screen.getAllByRole('link', { name: favoriteOffer.title }).forEach((link) =>
      expect(link).toHaveAttribute('href', `/offer/${favoriteOffer.id}`),
    );
  });

  it('Не отображает премиальную отметку для обычного предложения', () => {
    renderWithProviders(<FavoriteCard offer={{ ...favoriteOffer, isPremium: false }} />);
    expect(screen.queryByText('Premium')).not.toBeInTheDocument();
  });
});
