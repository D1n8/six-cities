import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SORT_OPTIONS } from '../../consts/sorting';
import SortingOptions from './sorting-options';

describe('Отрисовка вариантов сортировки', () => {
  it.each(SORT_OPTIONS)('Открывает список, выбирает %s и закрывает список', async (sortType) => {
    const onSortChange = vi.fn();
    const { container } = render(<SortingOptions sortType="Popular" onSortChange={onSortChange} />);
    const toggle = container.querySelector<HTMLButtonElement>('.places__sorting-type')!;
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('list')).toHaveClass('places__options--opened');
    await userEvent.click(within(screen.getByRole('list')).getByRole('button', { name: sortType }));
    expect(onSortChange).toHaveBeenCalledTimes(1);
    expect(onSortChange).toHaveBeenCalledWith(sortType);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('list')).not.toHaveClass('places__options--opened');
  });

  it('Закрывает список при повторном нажатии без выбора', async () => {
    const onSortChange = vi.fn();
    const { container } = render(<SortingOptions sortType="Popular" onSortChange={onSortChange} />);
    const toggle = container.querySelector<HTMLButtonElement>('.places__sorting-type')!;
    await userEvent.click(toggle);
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(onSortChange).not.toHaveBeenCalled();
  });

  it.each(SORT_OPTIONS)('Отображает выбранный вариант сортировки: %s', (sortType) => {
    const { container } = render(<SortingOptions sortType={sortType} onSortChange={vi.fn()} />);
    expect(screen.getByText('Sort by')).toBeInTheDocument();
    expect(container.querySelector('.places__sorting-type')).toHaveTextContent(sortType);
    expect(container.querySelector('.places__sorting-type')).toHaveAttribute('aria-expanded', 'false');
    expect(container.querySelector('.places__option--active')).toHaveTextContent(sortType);
    expect(within(screen.getByRole('list')).getAllByRole('button')).toHaveLength(4);
  });
});
