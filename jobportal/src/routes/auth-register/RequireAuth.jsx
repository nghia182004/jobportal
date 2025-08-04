import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import useAuth from "@/hooks/useAuth";
import { Navigate, Outlet, useLocation } from "react-router-dom";

const RequireAuth = ({ allowRoles }) => {
  const { auth } = useAuth();
  const location = useLocation();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Wait for auth state to stabilize
    setLoading(false);
  }, [auth]);

  if (loading) return <div>Loading...</div>;

  const hasRequiredRole = auth.roles?.some((role) =>
    allowRoles?.includes(role)
  );

  return hasRequiredRole ? (
    <Outlet />
  ) : auth.accessToken ? (
    <Navigate to="/unauthorized" state={{ from: location }} replace />
  ) : (
    <Navigate to="/login" state={{ from: location }} replace />
  );
};

export default RequireAuth;
