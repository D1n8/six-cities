import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { nearbyOffer, offer } from '../../../../test-utils/fixtures';
import { renderWithProviders } from '../../../../test-utils/render';
import OfferList from './offer-list';

describe('Отрисовка списка предложений', () => {
  it('Передаёт обработчик наведения каждой карточке списка', async () => {
    const onHover = vi.fn();
    renderWithProviders(<OfferList offers={[offer, nearbyOffer]} setActiveOfferId={onHover} />);
    const cards = screen.getAllByRole('article');
    await userEvent.hover(cards[1]);
    expect(onHover).toHaveBeenLastCalledWith(nearbyOffer.id);
    await userEvent.unhover(cards[1]);
    expect(onHover).toHaveBeenLastCalledWith(null);
    await userEvent.hover(cards[0]);
    expect(onHover).toHaveBeenLastCalledWith(offer.id);
  });

  it('Отображает каждое предложение', () => {
    renderWithProviders(<OfferList offers={[offer, nearbyOffer]} />);
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByRole('heading', { name: offer.title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: nearbyOffer.title })).toBeInTheDocument();
  });

  it('Отображает пустой список без карточек', () => {
    const { container } = renderWithProviders(<OfferList offers={[]} />);
    expect(screen.queryAllByRole('article')).toHaveLength(0);
    expect(container.querySelector('.cities__places-list')).toBeInTheDocument();
  });

  it('Отображает вариант списка соседних предложений', () => {
    const { container } = renderWithProviders(<OfferList offers={[offer]} isNear />);
    expect(container.querySelector('.near-places__list')).toBeInTheDocument();
  });
});
