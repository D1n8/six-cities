import { useEffect } from 'react';
import classNames from 'classnames';
import { Link, Navigate, useParams } from 'react-router-dom';
import Spinner from '../../components/spinner';
import UserNav from '../../components/user-nav';
import { AuthorizationStatus } from '../../consts';
import { OfferList, OfferReviewForm } from '../../entities/offer';
import ReviewList from '../../entities/review/ui/review-list';
import Map from '../../entities/map/ui';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { routes } from '../../routes/config/routes';
import { fetchOfferAction } from '../../store/api-actions';

function OfferPage() {
  const { id } = useParams();
  const page = useAppSelector((state) => state.offerPage);
  const authorizationStatus = useAppSelector((state) => state.authorizationStatus);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (id) {
      const request = dispatch(fetchOfferAction(id));
      return () => request.abort();
    }
  }, [dispatch, id]);

  if (!id) {
    return <Navigate to={routes.notFound.create()} replace />;
  }

  if (page.id !== id || page.status === 'idle' || page.status === 'loading') {
    return <Spinner />;
  }

  if (page.status === 'not-found') {
    return <Navigate to={routes.notFound.create()} replace />;
  }

  if (page.status === 'error' || !page.data) {
    return <p role="alert">Could not load offer. Please try again later.</p>;
  }

  const { offer, nearbyOffers, reviews } = page.data;
  const city = {
    title: offer.city.name,
    lat: offer.city.location.latitude,
    lng: offer.city.location.longitude,
    zoom: offer.city.location.zoom,
  };
  const points = [offer, ...nearbyOffers].map((item) => ({
    id: item.id,
    title: item.title,
    lat: item.location.latitude,
    lng: item.location.longitude,
  }));

  return (
    <div className="page">
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <Link className="header__logo-link" to={routes.main.create()}>
                <img
                  className="header__logo"
                  src="img/logo.svg"
                  alt="6 cities logo"
                  width="81"
                  height="41"
                />
              </Link>
            </div>
            <UserNav />
          </div>
        </div>
      </header>

      <main className="page__main page__main--offer">
        <section className="offer">
          <div className="offer__gallery-container container">
            <div className="offer__gallery">
              {offer.images.map((image) => (
                <div className="offer__image-wrapper" key={image}>
                  <img className="offer__image" src={image} alt={offer.title} />
                </div>
              ))}
            </div>
          </div>
          <div className="offer__container container">
            <div className="offer__wrapper">
              {offer.isPremium && (
                <div className="offer__mark">
                  <span>Premium</span>
                </div>
              )}
              <div className="offer__name-wrapper">
                <h1 className="offer__name">
                  {offer.title}
                </h1>
                <button className="offer__bookmark-button button" type="button">
                  <svg className="offer__bookmark-icon" width="31" height="33">
                    <use href="#icon-bookmark"></use>
                  </svg>
                  <span className="visually-hidden">To bookmarks</span>
                </button>
              </div>
              <div className="offer__rating rating">
                <div className="offer__stars rating__stars">
                  <span style={{ width: `${offer.rating * 20}%` }}></span>
                  <span className="visually-hidden">Rating</span>
                </div>
                <span className="offer__rating-value rating__value">{offer.rating}</span>
              </div>
              <ul className="offer__features">
                <li className="offer__feature offer__feature--entire">
                  {offer.type.charAt(0).toUpperCase() + offer.type.slice(1)}
                </li>
                <li className="offer__feature offer__feature--bedrooms">
                  {offer.bedrooms} Bedrooms
                </li>
                <li className="offer__feature offer__feature--adults">
                  Max {offer.maxAdults} adults
                </li>
              </ul>
              <div className="offer__price">
                <b className="offer__price-value">&euro;{offer.price}</b>
                <span className="offer__price-text">&nbsp;night</span>
              </div>
              <div className="offer__inside">
                <h2 className="offer__inside-title">What&apos;s inside</h2>
                <ul className="offer__inside-list">
                  {offer.goods.map((good) => (
                    <li className="offer__inside-item" key={good}>{good}</li>
                  ))}
                </ul>
              </div>
              <div className="offer__host">
                <h2 className="offer__host-title">Meet the host</h2>
                <div className="offer__host-user user">
                  <div className={classNames('offer__avatar-wrapper', 'user__avatar-wrapper', {
                    'offer__avatar-wrapper--pro': offer.host.isPro,
                  })}
                  >
                    <img
                      className="offer__avatar user__avatar"
                      src={offer.host.avatarUrl}
                      width="74"
                      height="74"
                      alt="Host avatar"
                    />
                  </div>
                  <span className="offer__user-name">{offer.host.name}</span>
                  {offer.host.isPro && <span className="offer__user-status">Pro</span>}
                </div>
                <div className="offer__description">
                  <p className="offer__text">
                    {offer.description}
                  </p>
                </div>
              </div>
              <section className="offer__reviews reviews">
                <ReviewList list={reviews} />
                {authorizationStatus === AuthorizationStatus.Auth && (
                  <OfferReviewForm offerId={offer.id} key={offer.id} />
                )}
              </section>
            </div>
            <section className="offer__map map">
              <Map city={city} points={points} />
            </section>
          </div>
        </section>
        <div className="container">
          <section className="near-places places">
            <h2 className="near-places__title">
              Other places in the neighbourhood
            </h2>
            <OfferList offers={nearbyOffers} isNear />
          </section>
        </div>
      </main>
    </div>
  );
}

export default OfferPage;
