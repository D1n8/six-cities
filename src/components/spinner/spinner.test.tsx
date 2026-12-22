import { render, screen } from '@testing-library/react';
import Spinner from './spinner';

describe('Индикатор загрузки', () => {
  it('Отображает доступный статус загрузки', () => {
    render(<Spinner />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading offers...');
  });
});
