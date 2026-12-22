import { render, screen } from '@testing-library/react';
import { review } from '../../../../test-utils/fixtures';
import ReviewList from './review-list';

describe('Отрисовка списка отзывов', () => {
  it('Отображает количество отзывов и все отзывы', () => {
    const secondReview = { ...review, id: 'review-2', comment: 'Another review' };
    render(<ReviewList list={[review, secondReview]} />);
    expect(screen.getByRole('heading', { name: 'Reviews · 2' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText(review.comment)).toBeInTheDocument();
    expect(screen.getByText(secondReview.comment)).toBeInTheDocument();
  });

  it('Отображает нулевое количество отзывов для пустого списка', () => {
    render(<ReviewList list={[]} />);
    expect(screen.getByRole('heading', { name: 'Reviews · 0' })).toBeInTheDocument();
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });
});
