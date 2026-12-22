import { render, screen, within } from '@testing-library/react';
import { SORT_OPTIONS } from '../../consts/sorting';
import SortingOptions from './sorting-options';

describe('Отрисовка вариантов сортировки', () => {
  it.each(SORT_OPTIONS)('Отображает выбранный вариант сортировки: %s', (sortType) => {
    const { container } = render(<SortingOptions sortType={sortType} onSortChange={vi.fn()} />);
    expect(screen.getByText('Sort by')).toBeInTheDocument();
    expect(container.querySelector('.places__sorting-type')).toHaveTextContent(sortType);
    expect(container.querySelector('.places__sorting-type')).toHaveAttribute('aria-expanded', 'false');
    expect(container.querySelector('.places__option--active')).toHaveTextContent(sortType);
    expect(within(screen.getByRole('list')).getAllByRole('button')).toHaveLength(4);
  });
});
