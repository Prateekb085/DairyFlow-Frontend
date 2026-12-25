
import { useState, useEffect } from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
  CircularProgress,
  Stack,
} from "@mui/material";

import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import AgricultureIcon from "@mui/icons-material/Agriculture";

import { useNavigate } from "react-router-dom";
import api from "../../services/api";

export default function Login() {
  const navigate = useNavigate();

  const [role, setRole] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Session expiry notification
  const [sessionMessage, setSessionMessage] = useState(
    () => sessionStorage.getItem("sessionMessage") || ""
  );

  // Remove the stored message after displaying it
  useEffect(() => {
    sessionStorage.removeItem("sessionMessage");
  }, []);

  const selectRole = (selectedRole) => {
    setRole(selectedRole);
    setUsername("");
    setPassword("");
    setError("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!role) {
      setError("Please select Admin or Farmer.");
      return;
    }

    if (!username.trim() || !password) {
      setError("Please enter your login credentials.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSessionMessage("");

      const response = await api.post("/auth/login", {
        username: username.trim(),
        password,
        role,
      });

      const {
        token,
        role: authenticatedRole,
        message,
      } = response.data;

      if (!token) {
        throw new Error(message || "Invalid login credentials.");
      }

      if (
        authenticatedRole !== role ||
        !["ADMIN", "FARMER"].includes(authenticatedRole)
      ) {
        throw new Error("Invalid account role.");
      }

      localStorage.setItem("token", token);
      localStorage.setItem("role", authenticatedRole);

      sessionStorage.removeItem("sessionMessage");

      if (authenticatedRole === "ADMIN") {
        navigate("/dashboard", { replace: true });
      } else {
        navigate("/farmer/dashboard", { replace: true });
      }
    } catch (err) {
      localStorage.removeItem("token");
      localStorage.removeItem("role");

      setError(
        err.response?.data?.message ||
          err.message ||
          "Login failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "background.default",
        p: 2,
      }}
    >
      <Card
        sx={{
          width: "100%",
          maxWidth: 460,
          borderRadius: 4,
          boxShadow: 6,
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Typography
            variant="h4"
            fontWeight={800}
            textAlign="center"
            color="primary"
          >
            🥛 DairyFlow
          </Typography>

          <Typography
            color="text.secondary"
            textAlign="center"
            sx={{ mt: 1, mb: 4 }}
          >
            Village Milk Dairy Management System
          </Typography>

          <Typography
            variant="h5"
            fontWeight={700}
            textAlign="center"
          >
            Welcome Back
          </Typography>

          <Typography
            color="text.secondary"
            textAlign="center"
            sx={{ mt: 1, mb: 3 }}
          >
            Select your role to continue
          </Typography>

          {/* Session Expiry Notification */}

          {sessionMessage && (
            <Alert
              severity="warning"
              onClose={() => setSessionMessage("")}
              sx={{
                mb: 3,
                borderRadius: 2,
              }}
            >
              {sessionMessage}
            </Alert>
          )}

          {/* Role Selection */}

          <Stack direction="row" spacing={2} mb={3}>
            <Button
              fullWidth
              disabled={loading}
              variant={
                role === "ADMIN" ? "contained" : "outlined"
              }
              onClick={() => selectRole("ADMIN")}
              sx={{
                py: 2.5,
                borderRadius: 3,
                display: "flex",
                flexDirection: "column",
                gap: 1,
                textTransform: "none",
              }}
            >
              <AdminPanelSettingsIcon sx={{ fontSize: 42 }} />

              <Typography fontWeight={700}>
                Admin
              </Typography>
            </Button>

            <Button
              fullWidth
              disabled={loading}
              variant={
                role === "FARMER" ? "contained" : "outlined"
              }
              onClick={() => selectRole("FARMER")}
              sx={{
                py: 2.5,
                borderRadius: 3,
                display: "flex",
                flexDirection: "column",
                gap: 1,
                textTransform: "none",
              }}
            >
              <AgricultureIcon sx={{ fontSize: 42 }} />

              <Typography fontWeight={700}>
                Farmer
              </Typography>
            </Button>
          </Stack>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleLogin}>
            <TextField
              fullWidth
              label={
                role === "FARMER"
                  ? "Registered Mobile Number"
                  : "Username"
              }
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              margin="normal"
              disabled={!role || loading}
              autoComplete="username"
              required
            />

            <TextField
              fullWidth
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              margin="normal"
              disabled={!role || loading}
              autoComplete="current-password"
              required
            />

            <Button
              fullWidth
              type="submit"
              variant="contained"
              size="large"
              disabled={loading || !role}
              sx={{
                mt: 3,
                py: 1.5,
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 700,
              }}
            >
              {loading ? (
                <CircularProgress size={24} color="inherit" />
              ) : role === "ADMIN" ? (
                "Login as Admin"
              ) : role === "FARMER" ? (
                "Login as Farmer"
              ) : (
                "Select Your Role"
              )}
            </Button>
          </Box>

          <Typography
            variant="body2"
            color="text.secondary"
            textAlign="center"
            sx={{ mt: 3 }}
          >
            Secure Login • DairyFlow
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
