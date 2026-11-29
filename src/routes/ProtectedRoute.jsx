import { Navigate, Outlet } from "react-router-dom";

export default function ProtectedRoute({
  allowedRoles = ["ADMIN"],
}) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token || !role) {
    return <Navigate to="/login" replace />;
  }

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