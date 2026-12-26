import { useCallback, useEffect, useState } from "react";

import {
  Box,
  Paper,
  Typography,
  Stack,
  Avatar,
  Chip,
  Button,
  Alert,
  CircularProgress,
  Divider,
} from "@mui/material";

import PersonIcon from "@mui/icons-material/Person";
import PhoneIcon from "@mui/icons-material/Phone";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import BadgeIcon from "@mui/icons-material/Badge";
import AgricultureIcon from "@mui/icons-material/Agriculture";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import RefreshIcon from "@mui/icons-material/Refresh";
import LockIcon from "@mui/icons-material/Lock";
import ManageAccountsIcon from "@mui/icons-material/ManageAccounts";

import { useNavigate } from "react-router-dom";

import FarmerLayout from "../../components/farmer/FarmerLayout";
import api from "../../services/api";

const paperStyle = {
  border: "1px solid",
  borderColor: "divider",
  borderRadius: 3,
  boxShadow: "none",
  minWidth: 0,
};

// Reusable Profile Field
function ProfileField({ icon, label, value }) {
  return (
    <Stack
      direction="row"
      spacing={1.5}
      alignItems="center"
      sx={{
        p: { xs: 1.3, sm: 1.8 },
        minWidth: 0,
        borderRadius: 2,
        bgcolor: "action.hover",
        transition: "0.2s",
        "&:hover": {
          bgcolor: "action.selected",
        },
      }}
    >
      <Box
        sx={{
          width: { xs: 36, sm: 42 },
          height: { xs: 36, sm: 42 },
          flexShrink: 0,
          borderRadius: 2,
          bgcolor: "rgba(22,163,74,0.12)",
          color: "#16A34A",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          "& svg": {
            fontSize: { xs: 19, sm: 22 },
          },
        }}
      >
        {icon}
      </Box>

      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography
          color="text.secondary"
          sx={{
            fontSize: { xs: 11, sm: 12 },
          }}
        >
          {label}
        </Typography>

        <Typography
          fontWeight={700}
          sx={{
            fontSize: { xs: 13, sm: 15 },
            overflowWrap: "anywhere",
            mt: 0.3,
          }}
        >
          {value ?? "-"}
        </Typography>
      </Box>
    </Stack>
  );
}

// Reusable Section Header
function SectionHeader({ icon, title, subtitle }) {
  return (
    <Stack
      direction="row"
      spacing={1.5}
      alignItems="center"
      mb={2}
    >
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: 2,
          bgcolor: "rgba(22,163,74,0.12)",
          color: "#16A34A",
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
            fontSize: { xs: 15, sm: 17 },
          }}
        >
          {title}
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
        >
          {subtitle}
        </Typography>
      </Box>
    </Stack>
  );
}

export default function FarmerProfile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load Farmer Profile
  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(
        "/farmer-portal/profile"
      );

      setProfile(response.data);
    } catch (err) {
      console.error("Farmer profile error:", err);

      setProfile(null);
      setError("Unable to load farmer profile.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  // Generate Profile Initials
  const initials = String(profile?.farmerName || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0))
    .join("")
    .toUpperCase();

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
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            spacing={1}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography
                fontWeight={800}
                sx={{
                  fontSize: {
                    xs: "1.45rem",
                    sm: "1.9rem",
                  },
                }}
              >
                My Profile
              </Typography>

              <Typography
                color="text.secondary"
                sx={{
                  fontSize: { xs: 11, sm: 14 },
                  mt: 0.5,
                }}
              >
                Manage your farmer account.
              </Typography>
            </Box>

            <Button
              variant="outlined"
              size="small"
              startIcon={<RefreshIcon />}
              onClick={loadProfile}
              disabled={loading}
              sx={{
                textTransform: "none",
                borderRadius: 2,
                py: 1,
                flexShrink: 0,
              }}
            >
              Refresh
            </Button>
          </Stack>

          {loading ? (
            <Box
              sx={{
                minHeight: "50vh",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <CircularProgress color="success" />
            </Box>
          ) : error ? (
            <Alert
              severity="error"
              action={
                <Button
                  color="inherit"
                  onClick={loadProfile}
                >
                  Retry
                </Button>
              }
            >
              {error}
            </Alert>
          ) : profile ? (
            <>
              {/* Compact Profile Banner */}
              <Paper
                sx={{
                  borderRadius: 3,
                  overflow: "hidden",
                  boxShadow: "none",
                  position: "relative",
                  background:
                    "linear-gradient(135deg, #14532D 0%, #16A34A 100%)",
                  color: "#FFFFFF",
                  p: { xs: 2, sm: 3, md: 4 },
                }}
              >
                <AgricultureIcon
                  sx={{
                    position: "absolute",
                    right: -15,
                    bottom: -25,
                    fontSize: { xs: 125, md: 220 },
                    color: "rgba(255,255,255,0.10)",
                    pointerEvents: "none",
                  }}
                />

                <Stack
                  direction={{
                    xs: "column",
                    sm: "row",
                  }}
                  justifyContent="space-between"
                  alignItems={{
                    xs: "flex-start",
                    sm: "center",
                  }}
                  spacing={2}
                  sx={{
                    position: "relative",
                    zIndex: 1,
                  }}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={{ xs: 1.5, sm: 2.5 }}
                    sx={{
                      minWidth: 0,
                      maxWidth: "100%",
                    }}
                  >
                    <Avatar
                      sx={{
                        width: { xs: 65, sm: 85 },
                        height: { xs: 65, sm: 85 },
                        fontSize: { xs: 25, sm: 34 },
                        fontWeight: 800,
                        bgcolor: "rgba(255,255,255,0.20)",
                        color: "#FFFFFF",
                        border: "2px solid rgba(255,255,255,0.5)",
                        flexShrink: 0,
                      }}
                    >
                      {initials || "F"}
                    </Avatar>

                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        fontWeight={800}
                        sx={{
                          fontSize: {
                            xs: "1.25rem",
                            sm: "1.8rem",
                          },
                          overflowWrap: "anywhere",
                          lineHeight: 1.3,
                        }}
                      >
                        {profile.farmerName || "Farmer"}
                      </Typography>

                      <Typography
                        sx={{
                          opacity: 0.85,
                          fontSize: {
                            xs: 12,
                            sm: 14,
                          },
                          mt: 0.5,
                        }}
                      >
                        Farmer • DairyFlow
                      </Typography>

                      <Chip
                        size="small"
                        icon={<BadgeIcon />}
                        label={`Code: ${profile.farmerCode || "-"}`}
                        sx={{
                          mt: 1,
                          bgcolor: "rgba(255,255,255,0.15)",
                          color: "#FFFFFF",
                          borderRadius: 1.5,
                          maxWidth: "100%",
                          "& .MuiChip-icon": {
                            color: "#FFFFFF",
                          },
                        }}
                      />
                    </Box>
                  </Stack>

                  <Chip
                    size="small"
                    icon={<VerifiedUserIcon />}
                    label={
                      profile.active
                        ? "Active Farmer"
                        : "Inactive Farmer"
                    }
                    sx={{
                      bgcolor: profile.active
                        ? "#DCFCE7"
                        : "#FEE2E2",
                      color: profile.active
                        ? "#166534"
                        : "#991B1B",
                      fontWeight: 700,
                      "& .MuiChip-icon": {
                        color: "inherit",
                      },
                    }}
                  />
                </Stack>
              </Paper>

              {/* Information Sections */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    lg: "repeat(2, minmax(0, 1fr))",
                  },
                  gap: { xs: 2, md: 3 },
                }}
              >
                {/* Personal Information */}
                <Paper
                  sx={{
                    ...paperStyle,
                    p: { xs: 1.5, sm: 2.5 },
                  }}
                >
                  <SectionHeader
                    icon={<PersonIcon />}
                    title="Personal Information"
                    subtitle="Your registered farmer details"
                  />

                  <Divider sx={{ mb: 2 }} />

                  <Stack spacing={1.5}>
                    <ProfileField
                      icon={<PersonIcon />}
                      label="Full Name"
                      value={profile.farmerName || "-"}
                    />

                    <ProfileField
                      icon={<BadgeIcon />}
                      label="Farmer Code"
                      value={profile.farmerCode || "-"}
                    />

                    <ProfileField
                      icon={<PhoneIcon />}
                      label="Registered Mobile Number"
                      value={profile.mobileNumber || "-"}
                    />

                    <ProfileField
                      icon={<LocationOnIcon />}
                      label="Village"
                      value={profile.village || "-"}
                    />
                  </Stack>
                </Paper>

                {/* Account Information */}
                <Paper
                  sx={{
                    ...paperStyle,
                    p: { xs: 1.5, sm: 2.5 },
                  }}
                >
                  <SectionHeader
                    icon={<ManageAccountsIcon />}
                    title="Account Information"
                    subtitle="Your DairyFlow login details"
                  />

                  <Divider sx={{ mb: 2 }} />

                  <Stack spacing={1.5}>
                    <ProfileField
                      icon={<PersonIcon />}
                      label="Login Username"
                      value={profile.username || "-"}
                    />

                    <ProfileField
                      icon={<VerifiedUserIcon />}
                      label="Account Role"
                      value="FARMER"
                    />

                    <ProfileField
                      icon={<BadgeIcon />}
                      label="Farmer ID"
                      value={String(profile.id ?? "-")}
                    />

                    <ProfileField
                      icon={<VerifiedUserIcon />}
                      label="Farmer Status"
                      value={
                        profile.active
                          ? "Active"
                          : "Inactive"
                      }
                    />
                  </Stack>
                </Paper>
              </Box>

              {/* Account Security */}
              <Paper
                sx={{
                  ...paperStyle,
                  p: { xs: 1.5, md: 2.5 },
                }}
              >
                <Stack
                  direction={{
                    xs: "column",
                    sm: "row",
                  }}
                  alignItems={{
                    xs: "stretch",
                    sm: "center",
                  }}
                  justifyContent="space-between"
                  spacing={2}
                >
                  <Stack
                    direction="row"
                    spacing={1.5}
                    alignItems="center"
                  >
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: 2,
                        bgcolor: "rgba(22,163,74,0.12)",
                        color: "#16A34A",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <LockIcon />
                    </Box>

                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        fontWeight={700}
                        sx={{
                          fontSize: {
                            xs: 14,
                            sm: 16,
                          },
                        }}
                      >
                        Account Security
                      </Typography>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Update your account password.
                      </Typography>
                    </Box>
                  </Stack>

                  <Button
                    variant="contained"
                    color="success"
                    startIcon={<LockIcon />}
                    onClick={() =>
                      navigate("/farmer/settings")
                    }
                    sx={{
                      borderRadius: 2,
                      textTransform: "none",
                      px: 3,
                      py: 1,
                      width: {
                        xs: "100%",
                        sm: "auto",
                      },
                    }}
                  >
                    Change Password
                  </Button>
                </Stack>
              </Paper>

              {/* Information Notice */}
              <Alert
                severity="info"
                sx={{
                  borderRadius: 2,
                  "& .MuiAlert-message": {
                    fontSize: {
                      xs: 12,
                      sm: 14,
                    },
                  },
                }}
              >
                To update your name, mobile number, village
                or other registered details, please contact
                the dairy administrator.
              </Alert>
            </>
          ) : (
            <Alert severity="warning">
              No profile information found.
            </Alert>
          )}
        </Stack>
      </Box>
    </FarmerLayout>
  );
}