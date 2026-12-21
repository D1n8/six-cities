import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Spinner from '../../components/spinner';
import UserNav from '../../components/user-nav';
import { FavoriteList } from '../../entities/favorite';
import { routes } from '../../routes/config/routes';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { fetchFavoritesAction } from '../../store/api-actions';
import { selectFavoriteCities, selectFavoriteGroups, selectFavoritesStatus } from '../../store/favorites/selectors';

function FavoritesPage() {
  const grouped = useAppSelector(selectFavoriteGroups);
  const cities = useAppSelector(selectFavoriteCities);
  const status = useAppSelector(selectFavoritesStatus);
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(fetchFavoritesAction());
  }, [dispatch]);

  if (status === 'idle' || status === 'loading') {
    return <Spinner />;
  }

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
            {status === 'error' && (
              <p role="alert">Could not load favorites. Please try again later.</p>
            )}
            {status !== 'error' && cities.length === 0 && (
              <p className="favorites__empty">Nothing yet saved</p>
            )}
            {status !== 'error' && cities.length > 0 && (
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
