import { screen } from '@testing-library/react';
import { favoriteOffer, offer } from '../../test-utils/fixtures';
import { renderWithProviders } from '../../test-utils/render';
import { makeState } from '../../test-utils/state';
import BookmarkButton from './bookmark-button';

describe('Отрисовка кнопки избранного', () => {
  it.each([true, false])('Отображает состояние избранного %s', (isFavorite) => {
    renderWithProviders(<BookmarkButton offerId={offer.id} isFavorite={isFavorite} />);
    const button = screen.getByRole('button', { name: isFavorite ? 'In bookmarks' : 'To bookmarks' });
    expect(button).toHaveAttribute('aria-pressed', String(isFavorite));
    expect(button.classList.contains('place-card__bookmark-button--active')).toBe(isFavorite);
  });

  it('Отображает увеличенную иконку на странице предложения', () => {
    const { container } = renderWithProviders(<BookmarkButton offerId={offer.id} isFavorite={false} isOffer />);
    expect(screen.getByRole('button')).toHaveClass('offer__bookmark-button');
    expect(container.querySelector('svg')).toHaveAttribute('width', '31');
    expect(container.querySelector('svg')).toHaveAttribute('height', '33');
  });

  it('Определяет текущее состояние избранного по загруженному списку', () => {
    const state = makeState();
    state.favorites = { ...state.favorites, status: 'loaded', offers: [favoriteOffer] };
    renderWithProviders(<BookmarkButton offerId={offer.id} isFavorite={false} />, state);
    expect(screen.getByRole('button', { name: 'In bookmarks' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('Отображает неактивную кнопку во время выполнения её запроса', () => {
    const state = makeState();
    state.favorites = { ...state.favorites, pendingIds: [offer.id] };
    renderWithProviders(<BookmarkButton offerId={offer.id} isFavorite={false} />, state);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('Отображает неактивную кнопку во время загрузки избранного', () => {
    const state = makeState();
    state.favorites = { ...state.favorites, status: 'loading' };
    renderWithProviders(<BookmarkButton offerId={offer.id} isFavorite={false} />, state);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});
