import { screen } from '@testing-library/react';
import { favoriteOffer } from '../../../../test-utils/fixtures';
import { renderWithProviders } from '../../../../test-utils/render';
import FavoriteList from './favorite-list';

describe('Отрисовка списка избранного', () => {
  it('Отображает сохранённые предложения с группировкой по городам', () => {
    const secondOffer = { ...favoriteOffer, id: 'amsterdam-offer', title: 'Amsterdam room', city: { ...favoriteOffer.city, name: 'Amsterdam' as const } };
    renderWithProviders(<FavoriteList grouped={{ Paris: [favoriteOffer], Amsterdam: [secondOffer] }} cities={['Paris', 'Amsterdam']} />);
    expect(screen.getByRole('link', { name: 'Paris' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Amsterdam' })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByRole('heading', { name: favoriteOffer.title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: secondOffer.title })).toBeInTheDocument();
  });

  it('Отображает пустой список без сохранённых предложений', () => {
    renderWithProviders(<FavoriteList grouped={{}} cities={[]} />);
    expect(screen.getByRole('list')).toBeEmptyDOMElement();
    expect(screen.queryAllByRole('article')).toHaveLength(0);
  });
});
