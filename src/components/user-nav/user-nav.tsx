import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthorizationStatus } from '../../consts';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { routes } from '../../routes/config/routes';
import { logoutAction } from '../../store/api-actions';

function UserNav() {
  const authorizationStatus = useAppSelector((state) => state.authorizationStatus);
  const user = useAppSelector((state) => state.user);
  const favoriteCount = useAppSelector((state) => state.offers.filter((offer) => offer.isFavorite).length);
  const dispatch = useAppDispatch();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [hasLogoutError, setHasLogoutError] = useState(false);

  const handleSignOut = () => {
    setIsLoggingOut(true);
    setHasLogoutError(false);
    dispatch(logoutAction()).then((result) => {
      setHasLogoutError(logoutAction.rejected.match(result));
      setIsLoggingOut(false);
    });
  };

  return (
    <nav className="header__nav">
      <ul className="header__nav-list">
        {authorizationStatus === AuthorizationStatus.Auth && user ? (
          <>
            <li className="header__nav-item user">
              <Link
                className="header__nav-link header__nav-link--profile"
                to={routes.favorites.create()}
              >
                <div
                  className="header__avatar-wrapper user__avatar-wrapper"
                  style={{ backgroundImage: `url(${user.avatarUrl})`, borderRadius: '50%' }}
                >
                </div>
                <span className="header__user-name user__name">{user.email}</span>
                <span className="header__favorite-count">{favoriteCount}</span>
              </Link>
            </li>
            <li className="header__nav-item">
              <button
                className="header__nav-link button"
                type="button"
                onClick={handleSignOut}
                disabled={isLoggingOut}
              >
                <span className="header__signout">Sign out</span>
              </button>
            </li>
          </>
        ) : (
          <li className="header__nav-item user">
            <Link
              className="header__nav-link header__nav-link--profile"
              to={routes.login.create()}
            >
              <div className="header__avatar-wrapper user__avatar-wrapper"></div>
              <span className="header__login">Sign in</span>
            </Link>
          </li>
        )}
      </ul>
      {hasLogoutError && <p role="alert">Could not sign out. Please try again.</p>}
    </nav>
  );
}

export default UserNav;
