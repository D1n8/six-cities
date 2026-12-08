import { Link } from 'react-router-dom';
import UserNav from '../../components/user-nav';
import { FavoriteList } from '../../entities/favorite';
import { groupFavoritesByCity } from '../../entities/favorite/utils/group-favorites-by-city';
import type { CityName, FavoriteOffer } from '../../types';
import { routes } from '../../routes/config/routes';

type FavoritesProp = { items: FavoriteOffer[] };

function FavoritesPage({ items }: FavoritesProp) {
  const grouped = groupFavoritesByCity(items);
  const cities = (Object.keys(grouped) as CityName[]).sort((a, b) =>
    a.localeCompare(b),
  );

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

      <main className="page__main page__main--favorites">
        <div className="page__favorites-container container">
          <section className="favorites">
            <h1 className="favorites__title">Saved listing</h1>
            {cities.length === 0 ? (
              <p className="favorites__empty">Nothing yet saved</p>
            ) : (
              <FavoriteList cities={cities} grouped={grouped} />
            )}
          </section>
        </div>
      </main>
      <footer className="footer container">
        <Link className="footer__logo-link" to={routes.main.create()}>
          <img
            className="footer__logo"
            src="img/logo.svg"
            alt="6 cities logo"
            width="64"
            height="33"
          />
        </Link>
      </footer>
    </div>
  );
}

export default FavoritesPage;
