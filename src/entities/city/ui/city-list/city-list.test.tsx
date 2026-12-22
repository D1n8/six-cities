import { render, screen } from '@testing-library/react';
import { CITIES } from '../../../../consts';
import CityList from './city-list';

describe('Отрисовка списка городов', () => {
  it('Отображает все шесть городов', () => {
    render(<CityList cities={CITIES} selectedCity="Paris" onCityChange={vi.fn()} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(6);
    CITIES.forEach((city) => expect(screen.getByRole('link', { name: city.title })).toBeInTheDocument());
  });

  it.each(CITIES)('Отмечает $title как единственный выбранный город', (selectedCity) => {
    const { container } = render(<CityList cities={CITIES} selectedCity={selectedCity.title} onCityChange={vi.fn()} />);
    expect(screen.getByRole('link', { name: selectedCity.title })).toHaveClass('tabs__item--active');
    expect(container.querySelectorAll('.tabs__item--active')).toHaveLength(1);
  });
});
