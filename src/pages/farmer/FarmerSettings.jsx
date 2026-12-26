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

const cardStyle = {
  p: { xs: 1.5, sm: 2.5 },
  borderRadius: 3,
  border: "1px solid",
  borderColor: "divider",
  boxShadow: "none",
  minWidth: 0,
};

// Reusable Password Field
function PasswordField({
  label,
  name,
  value,
  onChange,
  autoComplete,
  disabled,
  error,
  helperText,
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
      error={!!error}
      helperText={helperText}
      size="small"
      fullWidth
      required
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <IconButton
              type="button"
              onClick={() => setShow(!show)}
              edge="end"
              size="small"
              disabled={disabled}
              aria-label={`Toggle ${label} visibility`}
            >
              {show ? (
                <VisibilityOffIcon fontSize="small" />
              ) : (
                <VisibilityIcon fontSize="small" />
              )}
            </IconButton>
          </InputAdornment>
        ),
      }}
    />
  );
}

// Reusable Section Header
function SectionHeader({ icon, title, subtitle, color }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1.5}
    >
      <Box
        sx={{
          width: { xs: 40, sm: 46 },
          height: { xs: 40, sm: 46 },
          borderRadius: 2,
          bgcolor: `${color}15`,
          color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {icon}
      </Box>

      <Box sx={{ minWidth: 0 }}>
        <Typography
          fontWeight={700}
          sx={{
            fontSize: {
              xs: 15,
              sm: 17,
            },
          }}
        >
          {title}
        </Typography>

        <Typography
          color="text.secondary"
          sx={{
            fontSize: {
              xs: 11,
              sm: 13,
            },
          }}
        >
          {subtitle}
        </Typography>
      </Box>
    </Stack>
  );
}

// Theme Selection Card
function ThemeCard({ mode, selected, onSelect }) {
  const isLight = mode === "light";

  return (
    <Button
      variant="outlined"
      onClick={onSelect}
      aria-pressed={selected}
      sx={{
        p: { xs: 1, sm: 1.5 },
        minWidth: 0,
        borderRadius: 2,
        borderColor: selected
          ? "success.main"
          : "divider",
        borderWidth: selected ? 2 : 1,
        bgcolor: selected
          ? "rgba(22,163,74,0.06)"
          : "transparent",
        color: "text.primary",
        textTransform: "none",
        display: "flex",
        flexDirection: "column",
        gap: 1,
      }}
    >
      {/* Theme Preview */}
      <Box
        sx={{
          width: "100%",
          height: { xs: 64, sm: 85 },
          borderRadius: 1.5,
          bgcolor: isLight
            ? "#F1F5F9"
            : "#0F172A",
          border: "1px solid #94A3B8",
          overflow: "hidden",
          display: "flex",
        }}
      >
        <Box
          sx={{
            width: "27%",
            bgcolor: "#1E293B",
          }}
        />

        <Stack
          spacing={0.8}
          sx={{
            flex: 1,
            p: 1,
          }}
        >
          <Box
            sx={{
              height: 8,
              bgcolor: "#16A34A",
              borderRadius: 0.7,
            }}
          />

          <Box
            sx={{
              flex: 1,
              bgcolor: isLight
                ? "#FFFFFF"
                : "#334155",
              borderRadius: 0.7,
            }}
          />

          <Box
            sx={{
              height: 8,
              width: "65%",
              bgcolor: isLight
                ? "#CBD5E1"
                : "#475569",
              borderRadius: 0.7,
            }}
          />
        </Stack>
      </Box>

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="center"
        spacing={0.5}
        sx={{
          width: "100%",
          minWidth: 0,
        }}
      >
        {isLight ? (
          <LightModeIcon sx={{ fontSize: 17 }} />
        ) : (
          <DarkModeIcon sx={{ fontSize: 17 }} />
        )}

        <Typography
          fontWeight={600}
          sx={{
            fontSize: {
              xs: 11,
              sm: 13,
            },
          }}
        >
          {isLight ? "Light Mode" : "Dark Mode"}
        </Typography>

        {selected && (
          <CheckCircleIcon
            color="success"
            sx={{ fontSize: 15 }}
          />
        )}
      </Stack>
    </Button>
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

  // Handle Form Input
  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPasswords((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // Password Strength Indicator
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

  const passwordMismatch =
    !!passwords.confirmPassword &&
    passwords.newPassword !== passwords.confirmPassword;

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
      passwords.currentPassword === passwords.newPassword
    ) {
      setError(
        "New password must be different from current password."
      );
      return;
    }

    if (
      passwords.newPassword !== passwords.confirmPassword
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

      setPasswords({ ...emptyPasswords });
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

  // Reset Password Form
  const resetForm = () => {
    setPasswords({ ...emptyPasswords });
    setError("");
    setSuccess("");
  };

  return (
    <FarmerLayout>
      <Box
        sx={{
          width: "100%",
          minWidth: 0,
        }}
      >
        <Stack spacing={{ xs: 2, md: 3 }}>
          {/* Page Header */}
          <Box>
            <Typography
              fontWeight={800}
              sx={{
                fontSize: {
                  xs: "1.45rem",
                  sm: "1.9rem",
                },
              }}
            >
              Settings
            </Typography>

            <Typography
              color="text.secondary"
              sx={{
                fontSize: {
                  xs: 12,
                  sm: 14,
                },
                mt: 0.5,
              }}
            >
              Manage your account security and preferences.
            </Typography>
          </Box>

          {/* Responsive Settings Grid */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                lg: "minmax(0, 1.3fr) minmax(0, 1fr)",
              },
              gap: { xs: 2, md: 3 },
              alignItems: "start",
            }}
          >
            {/* Account Security */}
            <Paper sx={cardStyle}>
              <SectionHeader
                icon={<SecurityIcon />}
                title="Account Security"
                subtitle="Keep your DairyFlow account secure."
                color="#16A34A"
              />

              <Divider sx={{ my: 2 }} />

              <Typography
                fontWeight={700}
                sx={{
                  fontSize: { xs: 14, sm: 16 },
                  mb: 0.5,
                }}
              >
                Change Password
              </Typography>

              <Typography
                variant="caption"
                color="text.secondary"
                display="block"
                mb={2}
              >
                Set a new password for your account.
              </Typography>

              {error && (
                <Alert
                  severity="error"
                  sx={{
                    mb: 2,
                    borderRadius: 2,
                  }}
                >
                  {error}
                </Alert>
              )}

              {success && (
                <Alert
                  severity="success"
                  sx={{
                    mb: 2,
                    borderRadius: 2,
                  }}
                >
                  {success}
                </Alert>
              )}

              <Box
                component="form"
                onSubmit={handleChangePassword}
              >
                <Stack spacing={2}>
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

                  {/* Compact Password Strength */}
                  {!passwordChanged && (
                    <Box
                      sx={{
                        p: { xs: 1.5, sm: 2 },
                        borderRadius: 2,
                        bgcolor: "action.hover",
                      }}
                    >
                      <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        spacing={1}
                        mb={1}
                      >
                        <Typography
                          variant="body2"
                          fontWeight={600}
                        >
                          Password Strength
                        </Typography>

                        <Typography
                          fontWeight={700}
                          sx={{
                            fontSize: 12,
                            color: password
                              ? `${strengthColor}.main`
                              : "text.secondary",
                          }}
                        >
                          {strengthLabel}
                        </Typography>
                      </Stack>

                      <LinearProgress
                        variant="determinate"
                        value={(strength / 5) * 100}
                        color={strengthColor}
                        sx={{
                          height: 7,
                          borderRadius: 5,
                        }}
                      />

                      <Typography
                        variant="caption"
                        color="text.secondary"
                        display="block"
                        mt={1.5}
                        mb={1}
                      >
                        Recommended password guidelines
                      </Typography>

                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns: {
                            xs: "1fr",
                            sm: "repeat(2, minmax(0, 1fr))",
                          },
                          gap: 1,
                        }}
                      >
                        {requirements.map((item) => (
                          <Stack
                            key={item.label}
                            direction="row"
                            alignItems="center"
                            spacing={0.7}
                          >
                            <CheckCircleIcon
                              sx={{
                                fontSize: 17,
                                color: item.valid
                                  ? "success.main"
                                  : "text.disabled",
                                flexShrink: 0,
                              }}
                            />

                            <Typography
                              sx={{
                                fontSize: 11.5,
                                color: item.valid
                                  ? "success.main"
                                  : "text.secondary",
                              }}
                            >
                              {item.label}
                            </Typography>
                          </Stack>
                        ))}
                      </Box>
                    </Box>
                  )}

                  <PasswordField
                    label="Confirm New Password"
                    name="confirmPassword"
                    value={passwords.confirmPassword}
                    onChange={handlePasswordChange}
                    autoComplete="new-password"
                    disabled={saving || passwordChanged}
                    error={passwordMismatch}
                    helperText={
                      passwordMismatch
                        ? "Passwords do not match."
                        : ""
                    }
                  />

                  {passwords.confirmPassword &&
                    passwords.newPassword ===
                      passwords.confirmPassword && (
                      <Stack
                        direction="row"
                        alignItems="center"
                        spacing={0.5}
                      >
                        <CheckCircleIcon
                          color="success"
                          fontSize="small"
                        />

                        <Typography
                          variant="caption"
                          color="success.main"
                          fontWeight={600}
                        >
                          Passwords match
                        </Typography>
                      </Stack>
                    )}

                  {passwordChanged ? (
                    <Button
                      variant="contained"
                      color="success"
                      onClick={handleLogout}
                      fullWidth
                      sx={{
                        py: 1.2,
                        borderRadius: 2,
                        textTransform: "none",
                      }}
                    >
                      Login Again
                    </Button>
                  ) : (
                    <Stack
                      direction={{
                        xs: "column",
                        sm: "row",
                      }}
                      spacing={1.5}
                    >
                      <Button
                        type="submit"
                        variant="contained"
                        color="success"
                        disabled={saving}
                        startIcon={
                          saving ? (
                            <CircularProgress
                              size={16}
                              color="inherit"
                            />
                          ) : (
                            <LockIcon fontSize="small" />
                          )
                        }
                        sx={{
                          flex: 1,
                          py: 1.2,
                          borderRadius: 2,
                          textTransform: "none",
                        }}
                      >
                        {saving
                          ? "Updating..."
                          : "Change Password"}
                      </Button>

                      <Button
                        type="button"
                        variant="outlined"
                        onClick={resetForm}
                        disabled={saving}
                        sx={{
                          py: 1.1,
                          px: 3,
                          borderRadius: 2,
                          textTransform: "none",
                        }}
                      >
                        Reset
                      </Button>
                    </Stack>
                  )}
                </Stack>
              </Box>
            </Paper>

            {/* Appearance and Session Management */}
            <Stack spacing={{ xs: 2, md: 3 }}>
              {/* Appearance */}
              <Paper sx={cardStyle}>
                <SectionHeader
                  icon={
                    isDark ? (
                      <DarkModeIcon />
                    ) : (
                      <LightModeIcon />
                    )
                  }
                  title="Appearance"
                  subtitle="Customize your application theme."
                  color="#2563EB"
                />

                <Divider sx={{ my: 2 }} />

                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  spacing={1}
                >
                  <Box>
                    <Typography
                      fontWeight={700}
                      variant="body2"
                    >
                      Dark Mode
                    </Typography>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      Currently using{" "}
                      {isDark ? "Dark" : "Light"} Mode
                    </Typography>
                  </Box>

                  <Switch
                    checked={isDark}
                    onChange={() => toggleTheme()}
                    color="success"
                    inputProps={{
                      "aria-label": "Toggle dark mode",
                    }}
                  />
                </Stack>

                {/* Theme Options */}
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(2, minmax(0, 1fr))",
                    gap: 1.5,
                    mt: 2,
                  }}
                >
                  {["light", "dark"].map((mode) => {
                    const selected =
                      theme.palette.mode === mode;

                    return (
                      <ThemeCard
                        key={mode}
                        mode={mode}
                        selected={selected}
                        onSelect={() => {
                          if (!selected) {
                            toggleTheme();
                          }
                        }}
                      />
                    );
                  })}
                </Box>
              </Paper>

              {/* Session Management */}
              <Paper sx={cardStyle}>
                <SectionHeader
                  icon={<LogoutIcon />}
                  title="Session Management"
                  subtitle="Manage your current login session."
                  color="#DC2626"
                />

                <Divider sx={{ my: 2 }} />

                <Box
                  sx={{
                    bgcolor: "rgba(220,38,38,0.06)",
                    p: { xs: 1.5, sm: 2 },
                    borderRadius: 2,
                    border: "1px solid rgba(220,38,38,0.15)",
                  }}
                >
                  <Typography
                    fontWeight={700}
                    variant="body2"
                  >
                    Logout from DairyFlow
                  </Typography>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                    display="block"
                    sx={{ mt: 0.5 }}
                  >
                    Securely sign out of your current account.
                  </Typography>

                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<LogoutIcon />}
                    onClick={() => setLogoutOpen(true)}
                    disabled={saving}
                    fullWidth
                    sx={{
                      mt: 2,
                      py: 1,
                      borderRadius: 2,
                      textTransform: "none",
                    }}
                  >
                    Logout
                  </Button>
                </Box>
              </Paper>
            </Stack>
          </Box>

          {/* Logout Confirmation Dialog */}
          <Dialog
            open={logoutOpen}
            onClose={() => setLogoutOpen(false)}
            fullWidth
            maxWidth="xs"
            PaperProps={{
              sx: {
                borderRadius: 3,
                m: 2,
              },
            }}
          >
            <DialogTitle>
              <Stack
                direction="row"
                alignItems="center"
                spacing={1.5}
              >
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 2,
                    color: "error.main",
                    bgcolor: "rgba(220,38,38,0.12)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <LogoutIcon />
                </Box>

                <Typography
                  fontWeight={700}
                  fontSize={17}
                >
                  Confirm Logout
                </Typography>
              </Stack>
            </DialogTitle>

            <DialogContent>
              <Typography variant="body2">
                Are you sure you want to logout from DairyFlow?
              </Typography>
            </DialogContent>

            <DialogActions sx={{ p: 2 }}>
              <Button
                onClick={() => setLogoutOpen(false)}
                sx={{ textTransform: "none" }}
              >
                Cancel
              </Button>

              <Button
                variant="contained"
                color="error"
                onClick={handleLogout}
                sx={{
                  borderRadius: 2,
                  textTransform: "none",
                }}
              >
                Logout
              </Button>
            </DialogActions>
          </Dialog>

          {/* Footer */}
          <Typography
            variant="caption"
            color="text.secondary"
            textAlign="center"
            py={1}
          >
            DairyFlow – Village Milk Dairy Management System
          </Typography>
        </Stack>
      </Box>
    </FarmerLayout>
  );
}