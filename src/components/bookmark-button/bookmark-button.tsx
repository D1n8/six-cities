import { useState } from 'react';
import classNames from 'classnames';
import { useNavigate } from 'react-router-dom';
import { AuthorizationStatus } from '../../consts';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { routes } from '../../routes/config/routes';
import { changeFavoriteAction } from '../../store/api-actions';
import { selectFavoriteOffers, selectFavoritePendingIds, selectFavoritesStatus } from '../../store/favorites/selectors';
import { selectAuthorizationStatus } from '../../store/user/selectors';

type BookmarkButtonProps = {
  offerId: string;
  isFavorite: boolean;
  isOffer?: boolean;
};

function BookmarkButton({ offerId, isFavorite, isOffer = false }: BookmarkButtonProps) {
  const authorizationStatus = useAppSelector(selectAuthorizationStatus);
  const isPending = useAppSelector((state) => selectFavoritePendingIds(state).includes(offerId));
  const favoritesStatus = useAppSelector(selectFavoritesStatus);
  const isBookmarked = useAppSelector((state) => selectFavoritesStatus(state) === 'loaded'
    ? selectFavoriteOffers(state).some((offer) => offer.id === offerId)
    : isFavorite);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [hasError, setHasError] = useState(false);
  const prefix = isOffer ? 'offer' : 'place-card';

  const handleClick = () => {
    if (authorizationStatus !== AuthorizationStatus.Auth) {
      navigate(routes.login.create());
      return;
    }
    setHasError(false);
    dispatch(changeFavoriteAction({ offerId, isFavorite: !isBookmarked })).then((result) => {
      if (changeFavoriteAction.rejected.match(result)) {
        if (result.payload === 'unauthorized') {
          navigate(routes.login.create());
        } else {
          setHasError(true);
        }
      }
    });
  };

  return (
    <>
      <button
        className={classNames(`${prefix}__bookmark-button`, 'button', {
          [`${prefix}__bookmark-button--active`]: isBookmarked,
        })}
        type="button"
        aria-pressed={isBookmarked}
        disabled={isPending || favoritesStatus === 'loading'}
        onClick={handleClick}
      >
        <svg className={`${prefix}__bookmark-icon`} width={isOffer ? 31 : 18} height={isOffer ? 33 : 19}>
          <use href="#icon-bookmark" />
        </svg>
        <span className="visually-hidden">{isBookmarked ? 'In bookmarks' : 'To bookmarks'}</span>
      </button>
      {hasError && <span role="alert">Could not update favorites. Please try again.</span>}
    </>
  );
}

export default BookmarkButton;
