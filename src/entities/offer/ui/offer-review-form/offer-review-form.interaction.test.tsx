import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { offer, offerPageData, review } from '../../../../test-utils/fixtures';
import { createApiStore, pendingResponse, renderWithApi } from '../../../../test-utils/integration';
import { makeState } from '../../../../test-utils/state';
import OfferReviewForm from './offer-review-form';

describe('Взаимодействие с формой отзыва', () => {
  let environment: ReturnType<typeof createApiStore>;
  beforeEach(() => {
    localStorage.clear();
    const state = makeState();
    state.offer = { id: offer.id, requestId: null, status: 'loaded', data: offerPageData };
    environment = createApiStore(state);
  });
  afterEach(() => {
    environment.adapter.restore();
    localStorage.clear();
  });

  async function fillForm() {
    await userEvent.click(screen.getByTitle('perfect'));
    await userEvent.type(screen.getByLabelText('Your review'), `  ${review.comment}  `);
  }

  it('Разрешает отправку только с оценкой и как минимум 50 символами без крайних пробелов', async () => {
    renderWithApi(<OfferReviewForm offerId={offer.id} />, environment);
    const button = screen.getByRole('button', { name: 'Submit' });
    const textarea = screen.getByLabelText('Your review');
    await userEvent.type(textarea, 'a'.repeat(50));
    expect(button).toBeDisabled();
    await userEvent.click(screen.getByTitle('perfect'));
    expect(button).toBeEnabled();
    await userEvent.clear(textarea);
    await userEvent.type(textarea, ` ${'a'.repeat(49)} `);
    expect(button).toBeDisabled();
    await userEvent.click(button);
    expect(environment.adapter.history.post).toHaveLength(0);
  });

  it('Переключает оценку, оставляя выбранным только один вариант', async () => {
    const { container } = renderWithApi(<OfferReviewForm offerId={offer.id} />, environment);
    await userEvent.click(screen.getByTitle('perfect'));
    expect(container.querySelector('[id="5-stars"]')).toBeChecked();
    await userEvent.click(screen.getByTitle('good'));
    expect(container.querySelector('[id="4-stars"]')).toBeChecked();
    expect(container.querySelector('[id="5-stars"]')).not.toBeChecked();
    expect(screen.getAllByRole('radio').filter((input) => (input as HTMLInputElement).checked)).toHaveLength(1);
  });

  it('Отправляет оценку и обрезанный текст, добавляет отзыв в хранилище и очищает форму', async () => {
    const newReview = { ...review, id: 'new-review' };
    environment.adapter.onPost(`/comments/${offer.id}`).reply(200, newReview);
    renderWithApi(<OfferReviewForm offerId={offer.id} />, environment);
    await fillForm();
    await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(JSON.parse(environment.adapter.history.post[0].data as string)).toEqual({ comment: review.comment, rating: 5 });
    expect(environment.store.getState().offer.data?.reviews[0]).toEqual(newReview);
    expect(screen.getByLabelText('Your review')).toHaveValue('');
    screen.getAllByRole('radio').forEach((input) => expect(input).not.toBeChecked());
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('Блокирует поля и повторную отправку до завершения запроса', async () => {
    const pending = pendingResponse();
    environment.adapter.onPost(`/comments/${offer.id}`).reply(() => pending.response);
    renderWithApi(<OfferReviewForm offerId={offer.id} />, environment);
    await fillForm();
    const button = screen.getByRole('button', { name: 'Submit' });
    await userEvent.click(button);
    expect(screen.getByLabelText('Your review')).toBeDisabled();
    screen.getAllByRole('radio').forEach((input) => expect(input).toBeDisabled());
    expect(button).toBeDisabled();
    await userEvent.click(button);
    expect(environment.adapter.history.post).toHaveLength(1);
    await act(async () => {
      pending.resolve([200, { ...review, id: 'new-review' }]);
      await pending.response;
    });
    expect(screen.getByLabelText('Your review')).toBeEnabled();
  });

  it('Сохраняет отзыв и оценку при ошибке и позволяет повторить отправку', async () => {
    environment.adapter.onPost(`/comments/${offer.id}`).replyOnce(400, { message: 'Отзыв не принят' });
    environment.adapter.onPost(`/comments/${offer.id}`).reply(200, { ...review, id: 'new-review' });
    const { container } = renderWithApi(<OfferReviewForm offerId={offer.id} />, environment);
    await fillForm();
    await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Отзыв не принят');
    expect(screen.getByLabelText('Your review')).toHaveValue(`  ${review.comment}  `);
    expect(container.querySelector('[id="5-stars"]')).toBeChecked();
    expect(environment.store.getState().offer.data?.reviews).toEqual([review]);
    await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Your review')).toHaveValue('');
  });
});
