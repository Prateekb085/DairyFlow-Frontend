import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Box,
  Paper,
  Typography,
  Stack,
  Button,
  TextField,
  InputAdornment,
  IconButton,
  Alert,
  Divider,
  CircularProgress,
  LinearProgress,
  Switch,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  useTheme,
} from "@mui/material";

import LockIcon from "@mui/icons-material/Lock";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import SecurityIcon from "@mui/icons-material/Security";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import LogoutIcon from "@mui/icons-material/Logout";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import FarmerLayout from "../../components/farmer/FarmerLayout";
import { useThemeMode } from "../../context/ThemeContext";
import api from "../../services/api";

const emptyPasswords = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

function PasswordField({
  label,
  name,
  value,
  onChange,
  autoComplete,
  disabled,
}) {
  const [show, setShow] = useState(false);

  return (
    <TextField
      label={label}
      name={name}
      type={show ? "text" : "password"}
      value={value}
      onChange={onChange}
      autoComplete={autoComplete}
      disabled={disabled}
      fullWidth
      required
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <IconButton
              type="button"
              onClick={() => setShow(!show)}
              edge="end"
              aria-label={`Toggle ${label} visibility`}
            >
              {show ? (
                <VisibilityOffIcon />
              ) : (
                <VisibilityIcon />
              )}
            </IconButton>
          </InputAdornment>
        ),
      }}
    />
  );
}

export default function FarmerSettings() {
  const navigate = useNavigate();
  const theme = useTheme();

  const { toggleTheme } = useThemeMode();

  const isDark = theme.palette.mode === "dark";

  const [passwords, setPasswords] =
    useState(emptyPasswords);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [passwordChanged, setPasswordChanged] =
    useState(false);

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPasswords((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // Password strength indicator
  const password = passwords.newPassword;

  const requirements = [
    {
      label: "At least 8 characters",
      valid: password.length >= 8,
    },
    {
      label: "One uppercase letter",
      valid: /[A-Z]/.test(password),
    },
    {
      label: "One lowercase letter",
      valid: /[a-z]/.test(password),
    },
    {
      label: "One number",
      valid: /[0-9]/.test(password),
    },
    {
      label: "One special character",
      valid: /[^A-Za-z0-9\s]/.test(password),
    },
  ];

  const strength = requirements.filter(
    (item) => item.valid
  ).length;

  const strengthLabel =
    !password
      ? "Enter a password"
      : password.length < 8 || strength <= 2
      ? "Weak"
      : strength <= 4
      ? "Medium"
      : "Strong";

  const strengthColor =
    password.length < 8 || strength <= 2
      ? "error"
      : strength <= 4
      ? "warning"
      : "success";

  // Change Password
  const handleChangePassword = async (event) => {
    event.preventDefault();

    if (saving || passwordChanged) return;

    setError("");
    setSuccess("");

    if (!passwords.currentPassword.trim()) {
      setError("Current password is required.");
      return;
    }

    if (passwords.newPassword.length < 8) {
      setError(
        "New password must contain at least 8 characters."
      );
      return;
    }

    if (
      new TextEncoder().encode(
        passwords.newPassword
      ).length > 72
    ) {
      setError("New password is too long.");
      return;
    }

    if (!passwords.newPassword.trim()) {
      setError("Password cannot contain only spaces.");
      return;
    }

    if (
      passwords.currentPassword ===
      passwords.newPassword
    ) {
      setError(
        "New password must be different from current password."
      );
      return;
    }

    if (
      passwords.newPassword !==
      passwords.confirmPassword
    ) {
      setError("Passwords do not match.");
      return;
    }

    setSaving(true);

    try {
      await api.put("/auth/change-password", {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });

      setSuccess(
        "Password changed successfully. Please login again using your new password."
      );

      setPasswords(emptyPasswords);
      setPasswordChanged(true);

    } catch (err) {
      const data = err.response?.data;

      setError(
        typeof data === "string"
          ? data
          : data?.message ||
            "Unable to change password. Please check your current password."
      );
    } finally {
      setSaving(false);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");

    navigate("/login", { replace: true });
  };

  const resetForm = () => {
    setPasswords(emptyPasswords);
    setError("");
    setSuccess("");
  };

  const cardStyle = {
    p: { xs: 2.5, md: 3 },
    borderRadius: 4,
    border: "1px solid",
    borderColor: "divider",
  };

  return (
    <FarmerLayout>
      <Stack spacing={3}>

        {/* Page Header */}
        <Box>
          <Typography variant="h4" fontWeight={800}>
            Settings
          </Typography>

          <Typography color="text.secondary" mt={1}>
            Manage your account security and
            application preferences.
          </Typography>
        </Box>

        {/* Security Section */}
        <Paper elevation={0} sx={cardStyle}>
          <Stack
            direction="row"
            spacing={2}
            alignItems="center"
          >
            <Box
              sx={{
                p: 1.5,
                borderRadius: 3,
                bgcolor: "rgba(22,163,74,0.12)",
                color: "#16A34A",
                display: "flex",
              }}
            >
              <SecurityIcon fontSize="large" />
            </Box>

            <Box>
              <Typography variant="h6" fontWeight={700}>
                Account Security
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
              >
                Keep your DairyFlow account secure.
              </Typography>
            </Box>
          </Stack>

          <Divider sx={{ my: 3 }} />

          <Box
            component="form"
            onSubmit={handleChangePassword}
          >
            <Typography
              variant="h6"
              fontWeight={700}
              mb={1}
            >
              Change Password
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              mb={3}
            >
              Update your login password regularly.
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}

            {success && (
              <Alert severity="success" sx={{ mb: 3 }}>
                {success}
              </Alert>
            )}

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  lg: "1fr 1fr",
                },
                gap: 4,
              }}
            >
              {/* Password Form */}
              <Stack spacing={2.5}>
                <PasswordField
                  label="Current Password"
                  name="currentPassword"
                  value={passwords.currentPassword}
                  onChange={handlePasswordChange}
                  autoComplete="current-password"
                  disabled={saving || passwordChanged}
                />

                <PasswordField
                  label="New Password"
                  name="newPassword"
                  value={passwords.newPassword}
                  onChange={handlePasswordChange}
                  autoComplete="new-password"
                  disabled={saving || passwordChanged}
                />

                <PasswordField
                  label="Confirm New Password"
                  name="confirmPassword"
                  value={passwords.confirmPassword}
                  onChange={handlePasswordChange}
                  autoComplete="new-password"
                  disabled={saving || passwordChanged}
                />

                {passwords.confirmPassword &&
                  passwords.newPassword ===
                    passwords.confirmPassword && (
                    <Typography
                      variant="body2"
                      color="success.main"
                    >
                      Passwords match
                    </Typography>
                  )}

                <Stack direction="row" spacing={2}>
                  {passwordChanged ? (
                    <Button
                      variant="contained"
                      color="success"
                      onClick={handleLogout}
                    >
                      Login Again
                    </Button>
                  ) : (
                    <>
                      <Button
                        type="submit"
                        variant="contained"
                        color="success"
                        disabled={saving}
                        startIcon={
                          saving ? (
                            <CircularProgress
                              size={18}
                              color="inherit"
                            />
                          ) : (
                            <LockIcon />
                          )
                        }
                      >
                        {saving
                          ? "Updating..."
                          : "Change Password"}
                      </Button>

                      <Button
                        variant="outlined"
                        onClick={resetForm}
                        disabled={saving}
                      >
                        Reset
                      </Button>
                    </>
                  )}
                </Stack>
              </Stack>

              {/* Password Strength */}
              <Box
                sx={{
                  p: 3,
                  borderRadius: 3,
                  bgcolor: "action.hover",
                }}
              >
                <Typography fontWeight={700} mb={2}>
                  Password Strength
                </Typography>

                <Stack
                  direction="row"
                  justifyContent="space-between"
                  mb={1}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Security level
                  </Typography>

                  <Typography
                    variant="body2"
                    fontWeight={700}
                    color={
                      password
                        ? `${strengthColor}.main`
                        : "text.secondary"
                    }
                  >
                    {strengthLabel}
                  </Typography>
                </Stack>

                <LinearProgress
                  variant="determinate"
                  value={(strength / 5) * 100}
                  color={strengthColor}
                  sx={{
                    height: 9,
                    borderRadius: 5,
                  }}
                />

                <Typography
                  variant="body2"
                  fontWeight={600}
                  mt={3}
                  mb={2}
                >
                  Recommended password guidelines
                </Typography>

                <Stack spacing={1.5}>
                  {requirements.map((item) => (
                    <Stack
                      key={item.label}
                      direction="row"
                      alignItems="center"
                      spacing={1}
                    >
                      <CheckCircleIcon
                        sx={{
                          fontSize: 19,
                          color: item.valid
                            ? "success.main"
                            : "text.disabled",
                        }}
                      />

                      <Typography
                        variant="body2"
                        color={
                          item.valid
                            ? "success.main"
                            : "text.secondary"
                        }
                      >
                        {item.label}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </Box>
            </Box>
          </Box>
        </Paper>

        {/* Appearance Section */}
        <Paper elevation={0} sx={cardStyle}>
          <Stack
            direction="row"
            alignItems="center"
            spacing={2}
          >
            <Box
              sx={{
                p: 1.5,
                borderRadius: 3,
                bgcolor: "rgba(37,99,235,0.12)",
                color: "#2563EB",
                display: "flex",
              }}
            >
              {isDark ? (
                <DarkModeIcon fontSize="large" />
              ) : (
                <LightModeIcon fontSize="large" />
              )}
            </Box>

            <Box>
              <Typography variant="h6" fontWeight={700}>
                Appearance
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
              >
                Customize your application theme.
              </Typography>
            </Box>
          </Stack>

          <Divider sx={{ my: 3 }} />

          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
          >
            <Box>
              <Typography fontWeight={700}>
                Dark Mode
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
              >
                Currently using{" "}
                {isDark ? "Dark" : "Light"} Mode
              </Typography>
            </Box>

            <Switch
              checked={isDark}
              onChange={toggleTheme}
              color="success"
              inputProps={{
                "aria-label": "Toggle dark mode",
              }}
            />
          </Stack>

          {/* Theme Selection */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 2,
              mt: 3,
              maxWidth: 500,
            }}
          >
            {["light", "dark"].map((mode) => {
              const selected =
                theme.palette.mode === mode;

              return (
                <Button
                  key={mode}
                  variant="outlined"
                  onClick={() => {
                    if (!selected) toggleTheme();
                  }}
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    borderColor: selected
                      ? "success.main"
                      : "divider",
                    borderWidth: selected ? 2 : 1,
                    color: "text.primary",
                    textTransform: "none",
                    display: "flex",
                    flexDirection: "column",
                    gap: 1.5,
                  }}
                >
                  <Box
                    sx={{
                      width: "100%",
                      height: 90,
                      borderRadius: 2,
                      bgcolor:
                        mode === "light"
                          ? "#F1F5F9"
                          : "#0F172A",
                      border: "1px solid #94A3B8",
                      overflow: "hidden",
                      display: "flex",
                    }}
                  >
                    <Box
                      sx={{
                        width: "25%",
                        bgcolor: "#1E293B",
                      }}
                    />

                    <Stack
                      spacing={1}
                      sx={{ flex: 1, p: 1.5 }}
                    >
                      <Box
                        sx={{
                          height: 10,
                          bgcolor: "#16A34A",
                          borderRadius: 1,
                        }}
                      />

                      <Box
                        sx={{
                          flex: 1,
                          bgcolor:
                            mode === "light"
                              ? "#FFFFFF"
                              : "#334155",
                          borderRadius: 1,
                        }}
                      />
                    </Stack>
                  </Box>

                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                  >
                    {mode === "light" ? (
                      <LightModeIcon />
                    ) : (
                      <DarkModeIcon />
                    )}

                    <Typography fontWeight={600}>
                      {mode === "light"
                        ? "Light Mode"
                        : "Dark Mode"}
                    </Typography>

                    {selected && (
                      <CheckCircleIcon
                        color="success"
                        fontSize="small"
                      />
                    )}
                  </Stack>
                </Button>
              );
            })}
          </Box>
        </Paper>

        {/* Session Management */}
        <Paper elevation={0} sx={cardStyle}>
          <Stack
            direction="row"
            spacing={2}
            alignItems="center"
          >
            <Box
              sx={{
                p: 1.5,
                borderRadius: 3,
                bgcolor: "rgba(220,38,38,0.12)",
                color: "#DC2626",
                display: "flex",
              }}
            >
              <LogoutIcon fontSize="large" />
            </Box>

            <Box>
              <Typography variant="h6" fontWeight={700}>
                Session Management
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
              >
                Manage your current login session.
              </Typography>
            </Box>
          </Stack>

          <Divider sx={{ my: 3 }} />

          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{
              xs: "flex-start",
              sm: "center",
            }}
            spacing={2}
          >
            <Box>
              <Typography fontWeight={700}>
                Logout from DairyFlow
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
              >
                Securely sign out of your current account.
              </Typography>
            </Box>

            <Button
              variant="outlined"
              color="error"
              startIcon={<LogoutIcon />}
              onClick={() => setLogoutOpen(true)}
              disabled={saving}
            >
              Logout
            </Button>
          </Stack>
        </Paper>

        {/* Logout Confirmation */}
        <Dialog
          open={logoutOpen}
          onClose={() => setLogoutOpen(false)}
          fullWidth
          maxWidth="xs"
        >
          <DialogTitle fontWeight={700}>
            Confirm Logout
          </DialogTitle>

          <DialogContent>
            <Typography>
              Are you sure you want to logout
              from DairyFlow?
            </Typography>
          </DialogContent>

          <DialogActions sx={{ p: 2 }}>
            <Button
              onClick={() => setLogoutOpen(false)}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              color="error"
              onClick={handleLogout}
            >
              Logout
            </Button>
          </DialogActions>
        </Dialog>

        <Typography
          variant="caption"
          color="text.secondary"
          textAlign="center"
          py={2}
        >
          DairyFlow – Village Milk Dairy Management System
        </Typography>

      </Stack>
    </FarmerLayout>
  );
}