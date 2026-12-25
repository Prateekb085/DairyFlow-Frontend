
import { useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";

import {
  getTokenExpiry,
  isTokenExpired,
  logoutSession,
} from "../utils/auth";

export default function ProtectedRoute({
  allowedRoles = ["ADMIN"],
}) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const validSession =
    token &&
    !isTokenExpired(token) &&
    ["ADMIN", "FARMER"].includes(role);

  useEffect(() => {
    function checkSession() {
      const currentToken = localStorage.getItem("token");
      const currentRole = localStorage.getItem("role");

      if (
        !currentToken ||
        isTokenExpired(currentToken) ||
        !["ADMIN", "FARMER"].includes(currentRole)
      ) {
        logoutSession();
      } else if (
        currentToken !== token ||
        currentRole !== role
      ) {
        window.location.reload();
      }
    }

    if (!validSession) {
      checkSession();
      return;
    }

    const expiry = getTokenExpiry(token);
    const remainingTime = expiry - Date.now();

    // Automatically logout when token expires
    const timeout = setTimeout(
      checkSession,
      Math.max(0, Math.min(remainingTime, 2147483647))
    );

    // Check session every 30 seconds
    const interval = setInterval(checkSession, 30000);

    // Check when user returns to the browser
    window.addEventListener("focus", checkSession);

    // Synchronize session across browser tabs
    window.addEventListener("storage", checkSession);

    return () => {
      clearTimeout(timeout);
      clearInterval(interval);

      window.removeEventListener("focus", checkSession);
      window.removeEventListener("storage", checkSession);
    };
  }, [token, role, validSession]);

  // Invalid or expired session
  if (!validSession) {
    return <Navigate to="/login" replace />;
  }

  // Role-based access
  if (!allowedRoles.includes(role)) {
    if (role === "ADMIN") {
      return <Navigate to="/dashboard" replace />;
    }

    if (role === "FARMER") {
      return <Navigate to="/farmer/dashboard" replace />;
    }

    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
