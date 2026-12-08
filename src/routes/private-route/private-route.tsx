import { Navigate } from 'react-router-dom';
import Spinner from '../../components/spinner';
import { AuthorizationStatus } from '../../consts';
import { useAppSelector } from '../../hooks';

type PrivateRouteType = {
  children: React.ReactNode;
  redirectTo?: string;
};

function PrivateRoute({
  children,
  redirectTo = '/login',
}: PrivateRouteType) {
  const authorizationStatus = useAppSelector((state) => state.authorizationStatus);

  if (authorizationStatus === AuthorizationStatus.Unknown) {
    return <Spinner />;
  }

  return authorizationStatus === AuthorizationStatus.Auth
    ? children
    : <Navigate to={redirectTo} replace />;
}

export default PrivateRoute;
