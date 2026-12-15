import { memo } from 'react';
import classNames from 'classnames';
import { Link } from 'react-router-dom';
import type { Offer } from '../../../../types';
import { routes } from '../../../../routes/config/routes';

type OfferPropType = {
  offer: Offer;
  isNear?: boolean;
  setActiveOfferId?: (id: string | null) => void;
};

function OfferCard({ offer, isNear, setActiveOfferId }: OfferPropType) {
  const prefix = isNear ? 'near-places' : 'cities';
  return (
    <article
      className={classNames(`${prefix}__card`, 'place-card')}
      onMouseEnter={() => setActiveOfferId?.(offer.id)}
      onMouseLeave={() => setActiveOfferId?.(null)}
    >
      {offer.isPremium && (
        <div className="place-card__mark">
          <span>Premium</span>
        </div>
      )}
      <div
        className={classNames(
          `${prefix}__image-wrapper`,
          'place-card__image-wrapper',
        )}
      >
        <Link to={routes.offer.create(offer.id)}>
          <img
            className="place-card__image"
            src={offer.previewImage}
            width="260"
            height="200"
            alt="Place image"
          />
        </Link>
      </div>
      <div className="place-card__info">
        <div className="place-card__price-wrapper">
          <div className="place-card__price">
            <b className="place-card__price-value">&euro;{offer.price}</b>
            <span className="place-card__price-text">&#47;&nbsp;night</span>
          </div>
          <button className="place-card__bookmark-button button" type="button">
            <svg className="place-card__bookmark-icon" width="18" height="19">
              <use href="#icon-bookmark"></use>
            </svg>
            <span className="visually-hidden">To bookmarks</span>
          </button>
        </div>
        <div className="place-card__rating rating">
          <div className="place-card__stars rating__stars">
            <span style={{ width: `${(offer.rating / 5) * 100}%` }}></span>
            <span className="visually-hidden">Rating</span>
          </div>
        </div>
        <h2 className="place-card__name">
          <Link to={routes.offer.create(offer.id)}>{offer.title}</Link>
        </h2>
        <p className="place-card__type">{offer.type}</p>
      </div>
    </article>
  );
}

const MemoizedOfferCard = memo(OfferCard);

export default MemoizedOfferCard;
