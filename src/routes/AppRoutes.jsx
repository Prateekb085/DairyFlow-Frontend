
import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// Admin Pages
import Login from "../pages/auth/Login";
import Dashboard from "../pages/dashboard/Dashboard";
import Farmers from "../pages/farmers/Farmers";
import MilkEntries from "../pages/milk/MilkEntries";
import MilkRates from "../pages/MilkRates";
import Reports from "../pages/reports/Reports";
import Payments from "../pages/payments/Payments";
import Settings from "../pages/settings/Settings";
import CustomerBills from "../customer/CustomerBills";

// Farmer Pages
import FarmerDashboard from "../pages/farmer/FarmerDashboard";
import FarmerMilkHistory from "../pages/farmer/FarmerMilkHistory";
import FarmerPayments from "../pages/farmer/FarmerPayments";
import FarmerProfile from "../pages/farmer/FarmerProfile";
import FarmerSettings from "../pages/farmer/FarmerSettings";

// Protected Route
import ProtectedRoute from "./ProtectedRoute";

function HomeRedirect() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (role === "ADMIN") {
    return <Navigate to="/dashboard" replace />;
  }

  if (role === "FARMER") {
    return <Navigate to="/farmer/dashboard" replace />;
  }

  return <Navigate to="/login" replace />;
}

export default function AppRoutes() {
  return (
    <Routes>

      {/* PUBLIC ROUTES */}

      <Route path="/" element={<HomeRedirect />} />

      <Route path="/login" element={<Login />} />

      {/* ADMIN ROUTES */}

      <Route
        element={<ProtectedRoute allowedRoles={["ADMIN"]} />}
      >
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/farmers" element={<Farmers />} />

        <Route path="/milk" element={<MilkEntries />} />

        <Route path="/rates" element={<MilkRates />} />

        <Route path="/payments" element={<Payments />} />

        <Route
          path="/customer-bills"
          element={<CustomerBills />}
        />

        <Route path="/reports" element={<Reports />} />

        <Route path="/settings" element={<Settings />} />

      </Route>

      {/* FARMER ROUTES */}

      <Route
        element={<ProtectedRoute allowedRoles={["FARMER"]} />}
      >
        <Route
          path="/farmer/dashboard"
          element={<FarmerDashboard />}
        />

        <Route
          path="/farmer/milk-history"
          element={<FarmerMilkHistory />}
        />

        <Route
          path="/farmer/payments"
          element={<FarmerPayments />}
        />

        <Route
          path="/farmer/profile"
          element={<FarmerProfile />}
        />

        <Route
          path="/farmer/settings"
          element={<FarmerSettings />}
        />

      </Route>

      {/* FALLBACK ROUTE */}

      <Route path="*" element={<HomeRedirect />} />

    </Routes>
  );
}
