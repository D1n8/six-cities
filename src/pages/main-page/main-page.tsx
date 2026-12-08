import { useState } from 'react';
import type { City } from '../../types';
import CityList from '../../entities/city/ui/city-list';
import { OfferList, SortingOptions } from '../../entities/offer';
import type { SortType } from '../../entities/offer/consts/sorting';
import { sortOffers } from '../../entities/offer/utils/sort-offers';
import Map from '../../entities/map/ui/map';
import { CITIES } from '../../consts';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { changeCity } from '../../store/action';

function MainPage() {
  const [sortType, setSortType] = useState<SortType>('Popular');
  const [activeOfferId, setActiveOfferId] = useState<string | null>(null);
  const city = useAppSelector((state) => state.city);
  const allOffers = useAppSelector((state) => state.offers);
  const dispatch = useAppDispatch();
  const offers = sortOffers(
    allOffers.filter((offer) => offer.city.name === city.title),
    sortType,
  );
  const points = offers.map((offer) => ({
    id: offer.id,
    title: offer.title,
    lat: offer.location.latitude,
    lng: offer.location.longitude,
  }));

  const handleCityChange = (selectedCity: City) => {
    setActiveOfferId(null);
    dispatch(changeCity(selectedCity));
  };

  return (
    <div className="page page--gray page--main">
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <a className="header__logo-link header__logo-link--active">
                <img
                  className="header__logo"
                  src="img/logo.svg"
                  alt="6 cities logo"
                  width="81"
                  height="41"
                />
              </a>
            </div>
            <nav className="header__nav">
              <ul className="header__nav-list">
                <li className="header__nav-item user">
                  <a
                    className="header__nav-link header__nav-link--profile"
                    href="#"
                  >
                    <div className="header__avatar-wrapper user__avatar-wrapper"></div>
                    <span className="header__user-name user__name">
                      Oliver.conner@gmail.com
                    </span>
                    <span className="header__favorite-count">3</span>
                  </a>
                </li>
                <li className="header__nav-item">
                  <a className="header__nav-link" href="#">
                    <span className="header__signout">Sign out</span>
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </header>

      <main className="page__main page__main--index">
        <h1 className="visually-hidden">Cities</h1>
        <div className="tabs">
          <section className="locations container">
            <CityList
              cities={CITIES}
              selectedCity={city.title}
              onCityChange={handleCityChange}
            />
          </section>
        </div>

        <div className="cities">
          <div className="cities__places-container container">
            <section className="cities__places places">
              <h2 className="visually-hidden">Places</h2>
              <b className="places__found">
                {offers.length} places to stay in {city.title}
              </b>
              <SortingOptions sortType={sortType} onSortChange={setSortType} />
              <OfferList offers={offers} setActiveOfferId={setActiveOfferId} />
            </section>
            <div className="cities__right-section">
              <Map city={city} points={points} activeOfferId={activeOfferId} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default MainPage;
