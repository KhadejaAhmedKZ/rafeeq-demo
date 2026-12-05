/**
 * Route guards. They only decide what the browser shows: the API must still
 * check the role on every request (SEC-02), because front-end hiding alone is
 * not security (CDFR-04).
 */
import { Navigate, Outlet, useLocation } from "react-router";

import { homeFor, useSession } from "@/lib/session";

export function RequireAuth() {
  const { user } = useSession();
  const location = useLocation();
  if (!user) return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

export function RequireRole({ role }) {
  const { user } = useSession();
  if (user.role !== role) return <Navigate to={homeFor(user.role)} replace />;
  return <Outlet />;
}

export function HomeRedirect() {
  const { user } = useSession();
  return <Navigate to={homeFor(user.role)} replace />;
}
