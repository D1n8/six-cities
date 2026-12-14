import { Fragment, useState } from 'react';
import type { FormEvent } from 'react';
import { RATINGS } from '../../consts/ratings';
import type { RatingValueType } from '../../../../types';
import { useAppDispatch } from '../../../../hooks';
import { postReviewAction } from '../../../../store/api-actions';

function OfferReviewForm({ offerId }: { offerId: string }) {
  const [reviewText, setReviewText] = useState<string>('');
  const [rating, setRating] = useState<RatingValueType>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dispatch = useAppDispatch();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const comment = reviewText.trim();
    if (isSubmitting || rating === 0 || comment.length < 50) {
      return;
    }
    setIsSubmitting(true);
    setError(null);
    dispatch(postReviewAction({ offerId, comment, rating })).then((result) => {
      if (postReviewAction.fulfilled.match(result)) {
        setReviewText('');
        setRating(0);
      } else {
        setError(result.payload || 'Could not submit review. Please try again.');
      }
      setIsSubmitting(false);
    });
  };

  return (
    <form className="reviews__form form" onSubmit={handleSubmit}>
      <label className="reviews__label form__label" htmlFor="review">
        Your review
      </label>
      <div className="reviews__rating-form form__rating">
        {RATINGS.map(({ value, title }) => (
          <Fragment key={value}>
            <input
              className="form__rating-input visually-hidden"
              name="rating"
              value={value}
              id={`${value}-stars`}
              type="radio"
              checked={rating === value}
              disabled={isSubmitting}
              onChange={() => setRating(value)}
            />
            <label
              htmlFor={`${value}-stars`}
              className="reviews__rating-label form__rating-label"
              title={title}
            >
              <svg className="form__star-image" width="37" height="33">
                <use href="#icon-star" />
              </svg>
            </label>
          </Fragment>
        ))}
      </div>
      <textarea
        className="reviews__textarea form__textarea"
        id="review"
        name="review"
        placeholder="Tell how was your stay, what you like and what can be improved"
        value={reviewText}
        disabled={isSubmitting}
        onChange={(e) => setReviewText(e.target.value)}
      />
      {error && <p role="alert">{error}</p>}
      <div className="reviews__button-wrapper">
        <p className="reviews__help">
          To submit review please make sure to set
          <span className="reviews__star">rating</span> and describe your stay
          with at least
          <b className="reviews__text-amount">50 characters</b>.
        </p>
        <button
          className="reviews__submit form__submit button"
          type="submit"
          disabled={isSubmitting || rating === 0 || reviewText.trim().length < 50}
        >
          Submit
        </button>
      </div>
    </form>
  );
}

export default OfferReviewForm;
