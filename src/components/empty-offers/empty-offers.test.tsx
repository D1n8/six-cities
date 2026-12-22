import { render, screen } from '@testing-library/react';
import EmptyOffers from './empty-offers';

describe('Пустой список предложений', () => {
  it.each(['Paris', 'Amsterdam'] as const)('Отображает сообщение об отсутствии предложений для города %s', (cityName) => {
    const { container } = render(<EmptyOffers cityName={cityName} />);
    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
    expect(screen.getByText(`We could not find any property available at the moment in ${cityName}`)).toBeInTheDocument();
    expect(container.querySelector('.cities__places-container--empty')).toBeInTheDocument();
  });
});
