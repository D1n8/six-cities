import { render, screen } from '@testing-library/react';
import { review } from '../../../../test-utils/fixtures';
import ReviewItem from './review-item';

describe('Отрисовка отзыва', () => {
  it('Отображает автора, аватар, комментарий, оценку и дату', () => {
    const { container } = render(<ReviewItem {...review} />);
    expect(screen.getByText(review.user.name)).toBeInTheDocument();
    expect(screen.getByText(review.comment)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Reviews avatar' })).toHaveAttribute('src', review.user.avatarUrl);
    expect(screen.getByText('June 2026')).toHaveAttribute('datetime', review.date);
    expect(container.querySelector('.reviews__stars > span')).toHaveStyle({ width: '100%' });
  });
});
