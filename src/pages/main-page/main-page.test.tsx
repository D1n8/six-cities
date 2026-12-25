import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { CITIES } from '../../consts';
import type { Point } from '../../types';
import { nearbyOffer, offer } from '../../test-utils/fixtures';
import { createApiStore, renderWithApi } from '../../test-utils/integration';
import { makeState } from '../../test-utils/state';
import MainPage from './main-page';

vi.mock('../../entities/map/ui/map', () => {
  function MapStub({ points, activeOfferId }: { points: (Point & { id: string })[]; activeOfferId?: string | null }) {
    return <div data-testid="map" data-points={points.map((point) => point.id).join(',')} data-active={activeOfferId || ''} />;
  }
  return { default: MapStub };
});

describe('Главная страница', () => {
  let environment: ReturnType<typeof createApiStore>;
  beforeEach(() => {
    const state = makeState();
    state.offers = { ...state.offers, offers: [offer, { ...nearbyOffer, rating: 5 }, { ...offer, id: 'cologne', title: 'Cologne apartment', city: { ...offer.city, name: CITIES[1].title } }] };
    environment = createApiStore(state);
  });
  afterEach(() => environment.adapter.restore());

  it('Показывает предложения выбранного города и соответствующие точки карты', () => {
    renderWithApi(<MainPage />, environment);
    expect(screen.getByText('2 places to stay in Paris')).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.queryByText('Cologne apartment')).not.toBeInTheDocument();
    expect(screen.getByTestId('map')).toHaveAttribute('data-points', `${offer.id},${nearbyOffer.id}`);
  });

  it('Меняет город, заголовок, карточки и точки карты при нажатии на город', async () => {
    renderWithApi(<MainPage />, environment);
    await userEvent.click(screen.getByRole('link', { name: CITIES[1].title }));
    expect(screen.getByText(`1 places to stay in ${CITIES[1].title}`)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Cologne apartment' })).toBeInTheDocument();
    expect(screen.queryByText(offer.title)).not.toBeInTheDocument();
    expect(screen.getByTestId('map')).toHaveAttribute('data-points', 'cologne');
    expect(environment.store.getState().offers.city).toEqual(CITIES[1]);
  });

  it('Показывает пустое состояние и возвращается к карточкам при выборе другого города', async () => {
    renderWithApi(<MainPage />, environment);
    await userEvent.click(screen.getByRole('link', { name: CITIES[2].title }));
    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
    expect(screen.queryByTestId('map')).not.toBeInTheDocument();
    expect(screen.queryAllByRole('article')).toHaveLength(0);
    await userEvent.click(screen.getByRole('link', { name: 'Paris' }));
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.queryByText('No places to stay available')).not.toBeInTheDocument();
  });

  it('Сортирует карточки всеми способами и восстанавливает исходный порядок для Popular', async () => {
    const { container } = renderWithApi(<MainPage />, environment);
    const originalOffers = environment.store.getState().offers.offers;
    const cases = [
      { sort: 'Price: low to high', titles: [nearbyOffer.title, offer.title] },
      { sort: 'Price: high to low', titles: [offer.title, nearbyOffer.title] },
      { sort: 'Top rated first', titles: [nearbyOffer.title, offer.title] },
      { sort: 'Popular', titles: [offer.title, nearbyOffer.title] },
    ];
    for (const { sort, titles } of cases) {
      await userEvent.click(container.querySelector<HTMLButtonElement>('.places__sorting-type')!);
      const options = container.querySelector<HTMLUListElement>('.places__options')!;
      await userEvent.click(within(options).getByRole('button', { name: sort }));
      expect(screen.getAllByRole('article').map((card) => within(card).getByRole('heading').textContent)).toEqual(titles);
      expect(container.querySelector('.places__sorting-type')).toHaveTextContent(sort);
    }
    expect(environment.store.getState().offers.offers).toEqual(originalOffers);
  });

  it('Передаёт карте выбранную карточку и сбрасывает выбор при уходе курсора и смене города', async () => {
    renderWithApi(<MainPage />, environment);
    const card = screen.getAllByRole('article')[0];
    await userEvent.hover(card);
    expect(screen.getByTestId('map')).toHaveAttribute('data-active', offer.id);
    await userEvent.unhover(card);
    expect(screen.getByTestId('map')).toHaveAttribute('data-active', '');
    await userEvent.hover(card);
    await userEvent.click(screen.getByRole('link', { name: CITIES[1].title }));
    expect(screen.getByTestId('map')).toHaveAttribute('data-active', '');
  });

  it('Открывает страницу предложения по карточке', async () => {
    renderWithApi(<Routes><Route path="/" element={<MainPage />} /><Route path="/offer/:id" element={<h1>Предложение</h1>} /></Routes>, environment);
    await userEvent.click(screen.getByRole('link', { name: offer.title }));
    expect(screen.getByRole('heading', { name: 'Предложение' })).toBeInTheDocument();
  });
});
