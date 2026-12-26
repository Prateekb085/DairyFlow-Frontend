
import { useState, useRef } from "react";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  CircularProgress,
  IconButton,
  InputAdornment,
  FormControlLabel,
  Switch,
  Stack,
  Chip,
  Divider,
  useTheme,
  useMediaQuery,
} from "@mui/material";

import PeopleIcon from "@mui/icons-material/People";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import CloseIcon from "@mui/icons-material/Close";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

import DashboardLayout from "../../components/layout/DashboardLayout";
import api from "../../services/api";

// Settings Items

const settingsItems = [
  {
    id: "profile",
    title: "Admin Profile",
    description: "Manage your name, email and contact information.",
    icon: <PeopleIcon />,
    color: "primary",
  },
  {
    id: "dairy",
    title: "Dairy Information",
    description: "Manage dairy name, address and contact details.",
    icon: <BusinessOutlinedIcon />,
    color: "success",
  },
  {
    id: "security",
    title: "Security",
    description: "Change password and manage account security.",
    icon: <LockOutlinedIcon />,
    color: "warning",
  },
  {
    id: "payment",
    title: "Payment Configuration",
    description: "Manage UPI preferences and payment instructions.",
    icon: <AccountBalanceOutlinedIcon />,
    color: "secondary",
  },
  {
    id: "notifications",
    title: "Notifications",
    description: "Manage payment and milk collection notifications.",
    icon: <NotificationsOutlinedIcon />,
    color: "info",
    disabled: true,
  },
];

const initialProfile = {
  username: "",
  fullName: "",
  email: "",
  phone: "",
};

const initialDairy = {
  dairyName: "",
  address: "",
  phone: "",
  email: "",
};

const initialPasswords = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

const initialPayment = {
  paymentMethod: "UPI",
  upiEnabled: true,
  requireUtr: true,
  paymentInstructions: "",
};

const initialVisibility = {
  currentPassword: false,
  newPassword: false,
  confirmPassword: false,
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const phoneRegex = /^\d{10}$/;

const getError = (error, fallback) =>
  error.response?.data?.message || fallback;

// Settings Card

function SettingsCard({ item, onClick }) {
  return (
    <Card
      variant="outlined"
      sx={{
        width: "100%",
        minWidth: 0,
        height: "100%",
        borderRadius: { xs: "16px", md: "20px" },
        bgcolor: "background.paper",
        backgroundImage: "none",
        borderColor: "divider",
        transition: "all 0.2s ease",

        "@media (hover: hover)": {
          "&:hover": {
            borderColor: `${item.color}.main`,
            boxShadow: 3,
          },
        },
      }}
    >
      <CardContent
        sx={{
          p: { xs: 1.75, md: 3 },
          height: "100%",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",

          "&:last-child": {
            pb: { xs: 1.75, md: 3 },
          },
        }}
      >
        <Stack
          direction={{ xs: "row", sm: "column" }}
          alignItems={{ xs: "flex-start", sm: "stretch" }}
          spacing={2}
          sx={{ flex: 1 }}
        >
          <Box
            sx={{
              width: { xs: 44, md: 56 },
              height: { xs: 44, md: 56 },
              flexShrink: 0,
              borderRadius: "14px",
              bgcolor: `${item.color}.main`,
              color: `${item.color}.contrastText`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",

              "& .MuiSvgIcon-root": {
                fontSize: { xs: 23, md: 30 },
              },
            }}
          >
            {item.icon}
          </Box>

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              fontWeight={700}
              color="text.primary"
              sx={{
                fontSize: {
                  xs: "1rem",
                  md: "1.2rem",
                },
                mb: 0.75,
              }}
            >
              {item.title}
            </Typography>

            <Typography
              color="text.secondary"
              sx={{
                fontSize: {
                  xs: "0.8rem",
                  md: "0.875rem",
                },
                lineHeight: 1.6,
                overflowWrap: "anywhere",
              }}
            >
              {item.description}
            </Typography>
          </Box>
        </Stack>

        <Box
          sx={{
            mt: 2,
            display: "flex",
            justifyContent: {
              xs: "flex-end",
              sm: "flex-start",
            },
          }}
        >
          {item.disabled ? (
            <Chip
              label="Coming Soon"
              size="small"
              variant="outlined"
            />
          ) : (
            <Button
              variant="outlined"
              color={item.color}
              onClick={onClick}
              endIcon={<ChevronRightIcon />}
              sx={{
                minHeight: 40,
                px: 2,
                borderRadius: "10px",
                textTransform: "none",
                fontWeight: 600,
              }}
            >
              Configure
            </Button>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}

// Responsive Settings Dialog

function SettingsDialog({
  open,
  title,
  onClose,
  onSave,
  loading,
  saving,
  error,
  message,
  saveLabel = "Save Changes",
  saveDisabled = false,
  children,
}) {
  const theme = useTheme();

  const isMobile = useMediaQuery(
    theme.breakpoints.down("sm")
  );

  return (
    <Dialog
      open={open}
      onClose={() => {
        if (!saving) onClose();
      }}
      fullScreen={isMobile}
      fullWidth
      maxWidth="sm"
      disableEscapeKeyDown={saving}
      slotProps={{
        paper: {
          sx: {
            borderRadius: {
              xs: 0,
              sm: "20px",
            },
            bgcolor: "background.paper",
            backgroundImage: "none",
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          px: { xs: 2, md: 3 },
          py: 2,
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          gap={1}
        >
          <Typography
            fontWeight={700}
            sx={{
              fontSize: {
                xs: "1.15rem",
                md: "1.35rem",
              },
            }}
          >
            {title}
          </Typography>

          <IconButton
            onClick={onClose}
            disabled={saving}
            aria-label="Close dialog"
          >
            <CloseIcon />
          </IconButton>
        </Stack>
      </DialogTitle>

      <DialogContent
        sx={{
          px: { xs: 2, md: 3 },
          py: 3,
        }}
      >
        {loading ? (
          <Stack
            alignItems="center"
            justifyContent="center"
            spacing={2}
            sx={{ py: 6 }}
          >
            <CircularProgress size={32} />

            <Typography color="text.secondary">
              Loading information...
            </Typography>
          </Stack>
        ) : (
          <Stack
            spacing={2.5}
            sx={{ pt: 1 }}
          >
            {error && (
              <Alert severity="error">
                {error}
              </Alert>
            )}

            {message && (
              <Alert severity="success">
                {message}
              </Alert>
            )}

            <Box
              component="fieldset"
              disabled={saving}
              sx={{
                border: 0,
                p: 0,
                m: 0,
                minWidth: 0,
              }}
            >
              <Stack spacing={2.5}>
                {children}
              </Stack>
            </Box>
          </Stack>
        )}
      </DialogContent>

      <DialogActions
        sx={{
          p: { xs: 2, md: 3 },
          pb: {
            xs: "calc(16px + env(safe-area-inset-bottom, 0px))",
            md: 3,
          },
          borderTop: 1,
          borderColor: "divider",
          bgcolor: "background.paper",
          gap: 1,

          "& > :not(style) ~ :not(style)": {
            ml: 0,
          },
        }}
      >
        <Button
          variant="outlined"
          color="inherit"
          onClick={onClose}
          disabled={saving}
          sx={{
            flex: { xs: 1, sm: "none" },
            minHeight: 46,
            borderRadius: "10px",
            textTransform: "none",
          }}
        >
          Close
        </Button>

        <Button
          variant="contained"
          onClick={onSave}
          disabled={
            loading ||
            saving ||
            saveDisabled
          }
          sx={{
            flex: { xs: 2, sm: "none" },
            minHeight: 46,
            px: 3,
            borderRadius: "10px",
            textTransform: "none",
          }}
        >
          {saving ? (
            <CircularProgress
              size={22}
              color="inherit"
            />
          ) : (
            saveLabel
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// Password Field

function PasswordField({
  label,
  name,
  value,
  onChange,
  visible,
  onToggle,
  autoComplete,
  helperText,
}) {
  return (
    <TextField
      label={label}
      name={name}
      value={value}
      onChange={onChange}
      type={visible ? "text" : "password"}
      autoComplete={autoComplete}
      helperText={helperText}
      fullWidth
      required
      slotProps={{
        input: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={onToggle}
                onMouseDown={(event) =>
                  event.preventDefault()
                }
                edge="end"
                aria-label={
                  visible
                    ? `Hide ${label}`
                    : `Show ${label}`
                }
              >
                {visible ? (
                  <VisibilityOff />
                ) : (
                  <Visibility />
                )}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
}

// Main Settings Component

export default function Settings() {
  const [activeDialog, setActiveDialog] =
    useState(null);

  const [profile, setProfile] =
    useState(initialProfile);

  const [dairy, setDairy] =
    useState(initialDairy);

  const [passwords, setPasswords] =
    useState(initialPasswords);

  const [paymentConfig, setPaymentConfig] =
    useState(initialPayment);

  const [showPasswords, setShowPasswords] =
    useState(initialVisibility);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [passwordChanged, setPasswordChanged] =
    useState(false);

  const requestId = useRef(0);
  const saveLock = useRef(false);

  // Normalize API Responses

  const normalizeProfile = (data) => ({
    username: data?.username || "",
    fullName: data?.fullName || "",
    email: data?.email || "",
    phone: data?.phone || "",
  });

  const normalizeDairy = (data) => ({
    dairyName: data?.dairyName || "",
    address: data?.address || "",
    phone: data?.phone || "",
    email: data?.email || "",
  });

  const normalizePayment = (data) => ({
    paymentMethod: data?.paymentMethod || "UPI",
    upiEnabled: data?.upiEnabled ?? true,
    requireUtr: data?.requireUtr ?? true,
    paymentInstructions:
      data?.paymentInstructions || "",
  });

  // Open Settings Dialog

  const handleOpen = async (type) => {
    if (saveLock.current) return;

    const id = ++requestId.current;

    setActiveDialog(type);
    setMessage("");
    setError("");
    setLoaded(false);
    setLoading(type !== "security");

    if (type === "security") {
      setPasswords({ ...initialPasswords });
      setShowPasswords({ ...initialVisibility });
      setPasswordChanged(false);
      setLoaded(true);
      return;
    }

    try {
      if (type === "profile") {
        setProfile({ ...initialProfile });

        const response = await api.get(
          "/admin/profile"
        );

        if (id !== requestId.current) return;

        setProfile(
          normalizeProfile(response.data)
        );
      }

      if (type === "dairy") {
        setDairy({ ...initialDairy });

        const response = await api.get(
          "/admin/dairy"
        );

        if (id !== requestId.current) return;

        setDairy(
          normalizeDairy(response.data)
        );
      }

      if (type === "payment") {
        setPaymentConfig({ ...initialPayment });

        const response = await api.get(
          "/admin/payment-config"
        );

        if (id !== requestId.current) return;

        setPaymentConfig(
          normalizePayment(response.data)
        );
      }

      if (id === requestId.current) {
        setLoaded(true);
      }
    } catch (err) {
      if (id !== requestId.current) return;

      setError(
        getError(
          err,
          "Unable to load settings. Close and try again."
        )
      );
    } finally {
      if (id === requestId.current) {
        setLoading(false);
      }
    }
  };

  // Close Settings Dialog

  const handleClose = () => {
    if (saveLock.current) return;

    requestId.current += 1;

    setActiveDialog(null);
    setLoading(false);
    setLoaded(false);
    setError("");
    setMessage("");
    setPasswords({ ...initialPasswords });
    setShowPasswords({ ...initialVisibility });
  };

  // Handle Input Changes

  const handleChange = (setter) => (event) => {
    const {
      name,
      value,
      checked,
      type,
    } = event.target;

    setter((previous) => ({
      ...previous,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));

    setError("");
    setMessage("");
  };

  const togglePassword = (field) => {
    setShowPasswords((previous) => ({
      ...previous,
      [field]: !previous[field],
    }));
  };

  // Admin Profile Validation

  const validateProfile = () => {
    if (!profile.fullName.trim()) {
      return "Full name is required.";
    }

    if (!emailRegex.test(profile.email.trim())) {
      return "Please enter a valid email address.";
    }

    if (!phoneRegex.test(profile.phone.trim())) {
      return "Please enter a valid 10-digit mobile number.";
    }

    return "";
  };

  // Dairy Information Validation

  const validateDairy = () => {
    if (!dairy.dairyName.trim()) {
      return "Dairy name is required.";
    }

    if (!dairy.address.trim()) {
      return "Dairy address is required.";
    }

    if (!phoneRegex.test(dairy.phone.trim())) {
      return "Please enter a valid 10-digit mobile number.";
    }

    if (
      dairy.email.trim() &&
      !emailRegex.test(dairy.email.trim())
    ) {
      return "Please enter a valid email address.";
    }

    return "";
  };

  // Password Validation

  const validatePassword = () => {
    if (!passwords.currentPassword.trim()) {
      return "Current password is required.";
    }

    if (passwords.newPassword.length < 8) {
      return "New password must contain at least 8 characters.";
    }

    if (
      new TextEncoder().encode(
        passwords.newPassword
      ).length > 72
    ) {
      return "New password must not exceed 72 bytes.";
    }

    if (
      passwords.newPassword !==
      passwords.confirmPassword
    ) {
      return "New password and confirm password do not match.";
    }

    if (
      passwords.currentPassword ===
      passwords.newPassword
    ) {
      return "New password must be different from current password.";
    }

    return "";
  };

  // Save Settings

  const handleSave = async () => {
    if (
      saveLock.current ||
      loading ||
      !loaded ||
      (activeDialog === "security" && passwordChanged)
    ) {
      return;
    }

    setError("");
    setMessage("");

    let validationError = "";

    if (activeDialog === "profile") {
      validationError = validateProfile();
    }

    if (activeDialog === "dairy") {
      validationError = validateDairy();
    }

    if (activeDialog === "security") {
      validationError = validatePassword();
    }

    if (activeDialog === "payment") {
      if (
        paymentConfig.paymentInstructions.length > 1000
      ) {
        validationError =
          "Payment instructions must not exceed 1000 characters.";
      }
    }

    if (validationError) {
      setError(validationError);
      return;
    }

    saveLock.current = true;
    setSaving(true);

    try {
      // Update Admin Profile

      if (activeDialog === "profile") {
        const response = await api.put(
          "/admin/profile",
          {
            fullName: profile.fullName.trim(),
            email: profile.email.trim(),
            phone: profile.phone.trim(),
          }
        );

        setProfile(
          normalizeProfile(response.data)
        );

        setMessage(
          "Admin profile updated successfully!"
        );
      }

      // Update Dairy Information

      if (activeDialog === "dairy") {
        const response = await api.put(
          "/admin/dairy",
          {
            dairyName: dairy.dairyName.trim(),
            address: dairy.address.trim(),
            phone: dairy.phone.trim(),
            email: dairy.email.trim(),
          }
        );

        setDairy(
          normalizeDairy(response.data)
        );

        setMessage(
          "Dairy information saved successfully!"
        );
      }

      // Change Password

      if (activeDialog === "security") {
        const response = await api.put(
          "/auth/change-password",
          {
            currentPassword:
              passwords.currentPassword,
            newPassword:
              passwords.newPassword,
          }
        );

        const responseMessage =
          typeof response.data === "string"
            ? response.data
            : response.data?.message ||
              "Password changed successfully!";

        setMessage(responseMessage);

        setPasswords({ ...initialPasswords });

        setShowPasswords({
          ...initialVisibility,
        });

        setPasswordChanged(true);
      }

      // Update Payment Configuration

      if (activeDialog === "payment") {
        const response = await api.put(
          "/admin/payment-config",
          paymentConfig
        );

        setPaymentConfig(
          normalizePayment(response.data)
        );

        setMessage(
          "Payment configuration updated successfully!"
        );
      }
    } catch (err) {
      setError(
        getError(
          err,
          "Unable to save changes. Please try again."
        )
      );
    } finally {
      saveLock.current = false;
      setSaving(false);
    }
  };

  // Dialog Title

  const dialogTitles = {
    profile: "Admin Profile",
    dairy: "Dairy Information",
    security: "Change Password",
    payment: "Payment Configuration",
  };

  return (
    <DashboardLayout>
      <Box
        sx={{
          width: "100%",
          minWidth: 0,
          boxSizing: "border-box",
          pb: 3,
        }}
      >
        {/* Page Heading */}

        <Box sx={{ mb: { xs: 2.5, md: 4 } }}>
          <Typography
            variant="h4"
            fontWeight={700}
            color="text.primary"
            sx={{
              fontSize: {
                xs: "1.5rem",
                md: "2.125rem",
              },
            }}
          >
            Settings
          </Typography>

          <Typography
            color="text.secondary"
            sx={{
              mt: 0.75,
              fontSize: {
                xs: "0.85rem",
                md: "1rem",
              },
            }}
          >
            Manage your DairyFlow application settings.
          </Typography>
        </Box>

        {/* Responsive Settings Cards */}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              sm: "repeat(2, minmax(0, 1fr))",
              lg: "repeat(3, minmax(0, 1fr))",
            },
            gap: {
              xs: 1.5,
              sm: 2,
              md: 3,
            },
            alignItems: "stretch",
          }}
        >
          {settingsItems.map((item) => (
            <SettingsCard
              key={item.id}
              item={item}
              onClick={() => handleOpen(item.id)}
            />
          ))}
        </Box>

        {/* Application Information */}

        <Card
          variant="outlined"
          sx={{
            mt: { xs: 2.5, md: 4 },
            borderRadius: "16px",
            bgcolor: "background.paper",
            backgroundImage: "none",
          }}
        >
          <CardContent
            sx={{
              p: { xs: 2, md: 3 },
              "&:last-child": {
                pb: { xs: 2, md: 3 },
              },
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              spacing={1.5}
            >
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: "12px",
                  bgcolor: "primary.main",
                  color: "primary.contrastText",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                DF
              </Box>

              <Box sx={{ minWidth: 0 }}>
                <Typography fontWeight={700}>
                  DairyFlow
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  Village Milk Dairy Management System
                </Typography>
              </Box>
            </Stack>

            <Divider sx={{ my: 2 }} />

            <Typography
              variant="body2"
              color="text.secondary"
            >
              Manage farmers, milk collections,
              billing, payments and dairy operations
              from a single application.
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Common Settings Dialog */}

      <SettingsDialog
        open={Boolean(activeDialog)}
        title={dialogTitles[activeDialog] || "Settings"}
        onClose={handleClose}
        onSave={handleSave}
        loading={loading}
        saving={saving}
        error={error}
        message={message}
        saveDisabled={
          !loaded ||
          (activeDialog === "security" &&
            passwordChanged)
        }
        saveLabel={
          activeDialog === "security"
            ? "Update Password"
            : activeDialog === "payment"
              ? "Save Configuration"
              : "Save Changes"
        }
      >
        {/* Admin Profile */}

        {activeDialog === "profile" && (
          <>
            <TextField
              label="Username"
              value={profile.username}
              fullWidth
              disabled
            />

            <TextField
              label="Full Name"
              name="fullName"
              value={profile.fullName}
              onChange={handleChange(setProfile)}
              fullWidth
              required
              autoComplete="name"
            />

            <TextField
              label="Email Address"
              name="email"
              type="email"
              value={profile.email}
              onChange={handleChange(setProfile)}
              fullWidth
              required
              autoComplete="email"
            />

            <TextField
              label="Mobile Number"
              name="phone"
              value={profile.phone}
              onChange={handleChange(setProfile)}
              fullWidth
              required
              autoComplete="tel"
              slotProps={{
                htmlInput: {
                  maxLength: 10,
                  inputMode: "numeric",
                },
              }}
            />
          </>
        )}

        {/* Dairy Information */}

        {activeDialog === "dairy" && (
          <>
            <TextField
              label="Dairy Name"
              name="dairyName"
              value={dairy.dairyName}
              onChange={handleChange(setDairy)}
              fullWidth
              required
            />

            <TextField
              label="Dairy Address"
              name="address"
              value={dairy.address}
              onChange={handleChange(setDairy)}
              fullWidth
              multiline
              minRows={3}
              required
            />

            <TextField
              label="Contact Number"
              name="phone"
              value={dairy.phone}
              onChange={handleChange(setDairy)}
              fullWidth
              required
              slotProps={{
                htmlInput: {
                  maxLength: 10,
                  inputMode: "numeric",
                },
              }}
            />

            <TextField
              label="Email Address"
              name="email"
              type="email"
              value={dairy.email}
              onChange={handleChange(setDairy)}
              fullWidth
            />
          </>
        )}

        {/* Security */}

        {activeDialog === "security" && (
          <>
            <Typography
              variant="body2"
              color="text.secondary"
            >
              Update your admin account password
              to keep your account secure.
            </Typography>

            {passwordChanged ? (
              <Alert severity="info">
                Your existing session may no longer
                be valid. Please log out and log in
                again using your new password.
              </Alert>
            ) : (
              <>
                <PasswordField
                  label="Current Password"
                  name="currentPassword"
                  value={passwords.currentPassword}
                  onChange={handleChange(setPasswords)}
                  visible={showPasswords.currentPassword}
                  onToggle={() =>
                    togglePassword("currentPassword")
                  }
                  autoComplete="current-password"
                />

                <PasswordField
                  label="New Password"
                  name="newPassword"
                  value={passwords.newPassword}
                  onChange={handleChange(setPasswords)}
                  visible={showPasswords.newPassword}
                  onToggle={() =>
                    togglePassword("newPassword")
                  }
                  autoComplete="new-password"
                  helperText="Minimum 8 characters"
                />

                <PasswordField
                  label="Confirm New Password"
                  name="confirmPassword"
                  value={passwords.confirmPassword}
                  onChange={handleChange(setPasswords)}
                  visible={showPasswords.confirmPassword}
                  onToggle={() =>
                    togglePassword("confirmPassword")
                  }
                  autoComplete="new-password"
                />

                <Alert severity="info">
                  Use a strong password and do not
                  share it with anyone.
                </Alert>
              </>
            )}
          </>
        )}

        {/* Payment Configuration */}

        {activeDialog === "payment" && (
          <>
            <Alert severity="info">
              These settings manage payment
              preferences. They do not activate
              live Razorpay payments or automatic
              farmer payouts.
            </Alert>

            <TextField
              label="Payment Method"
              value={
                paymentConfig.paymentMethod === "UPI"
                  ? "Direct UPI"
                  : paymentConfig.paymentMethod
              }
              fullWidth
              disabled
            />

            <Card
              variant="outlined"
              sx={{
                borderRadius: "12px",
                bgcolor: "background.default",
                backgroundImage: "none",
              }}
            >
              <CardContent
                sx={{
                  p: 2,
                  "&:last-child": { pb: 2 },
                }}
              >
                <Stack spacing={1}>
                  <FormControlLabel
                    sx={{
                      m: 0,
                      justifyContent: "space-between",
                      gap: 1,
                    }}
                    labelPlacement="start"
                    control={
                      <Switch
                        name="upiEnabled"
                        checked={paymentConfig.upiEnabled}
                        onChange={handleChange(
                          setPaymentConfig
                        )}
                      />
                    }
                    label={
                      <Box>
                        <Typography fontWeight={600}>
                          Enable UPI Payments
                        </Typography>

                        <Typography
                          variant="caption"
                          color="text.secondary"
                        >
                          Store UPI payment preference
                        </Typography>
                      </Box>
                    }
                  />

                  <Divider />

                  <FormControlLabel
                    sx={{
                      m: 0,
                      justifyContent: "space-between",
                      gap: 1,
                    }}
                    labelPlacement="start"
                    control={
                      <Switch
                        name="requireUtr"
                        checked={paymentConfig.requireUtr}
                        onChange={handleChange(
                          setPaymentConfig
                        )}
                      />
                    }
                    label={
                      <Box>
                        <Typography fontWeight={600}>
                          Require UTR
                        </Typography>

                        <Typography
                          variant="caption"
                          color="text.secondary"
                        >
                          Transaction reference preference
                        </Typography>
                      </Box>
                    }
                  />
                </Stack>
              </CardContent>
            </Card>

            <TextField
              label="Payment Instructions"
              name="paymentInstructions"
              value={paymentConfig.paymentInstructions}
              onChange={handleChange(setPaymentConfig)}
              multiline
              minRows={4}
              fullWidth
              slotProps={{
                htmlInput: {
                  maxLength: 1000,
                },
              }}
              helperText={`${paymentConfig.paymentInstructions.length}/1000 characters`}
            />
          </>
        )}
      </SettingsDialog>
    </DashboardLayout>
  );
}
