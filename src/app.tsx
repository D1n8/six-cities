import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Spinner from './components/spinner';
import { AuthorizationStatus } from './consts';
import MainPage from './pages/main-page';
import LoginPage from './pages/login-page';
import FavoritesPage from './pages/favorites-page';
import OfferPage from './pages/offer-page';
import NotFoundPage from './pages/not-found-page';
import PrivateRoute from './routes/private-route';
import { isFavorite } from './entities/favorite/utils/is-favorite';
import { routes } from './routes/config/routes';
import { useAppSelector } from './hooks';

function App() {
  const offers = useAppSelector((state) => state.offers);
  const authorizationStatus = useAppSelector((state) => state.authorizationStatus);
  const isOffersLoading = useAppSelector((state) => state.isOffersLoading);
  const hasOffersLoadingError = useAppSelector((state) => state.hasOffersLoadingError);

  if (isOffersLoading || authorizationStatus === AuthorizationStatus.Unknown) {
    return <Spinner />;
  }

  if (hasOffersLoadingError) {
    return (
      <main className="page__main container">
        <p role="alert">Could not load offers. Please try again later.</p>
      </main>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path={routes.main.mask}
          element={<MainPage />}
        />
        <Route path={routes.login.mask} element={<LoginPage />} />
        <Route
          path={routes.favorites.mask}
          element={
            <PrivateRoute>
              <FavoritesPage items={offers.filter(isFavorite)} />
            </PrivateRoute>
          }
        />
        <Route path={routes.offer.mask} element={<OfferPage />} />
        <Route path={routes.notFound.mask} element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
