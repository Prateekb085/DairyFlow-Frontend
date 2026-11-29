import { useEffect, useState } from "react";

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

import { useNavigate } from "react-router-dom";

import FarmerLayout from "../../components/farmer/FarmerLayout";
import api from "../../services/api";

function ProfileField({ icon, label, value }) {
  return (
    <Stack
      direction="row"
      spacing={2}
      alignItems="center"
      sx={{
        p: 2.5,
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 3,
        transition: "0.2s",
        "&:hover": {
          bgcolor: "action.hover",
        },
      }}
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
        {icon}
      </Box>

      <Box sx={{ minWidth: 0 }}>
        <Typography
          variant="body2"
          color="text.secondary"
        >
          {label}
        </Typography>

        <Typography
          fontWeight={700}
          sx={{ overflowWrap: "anywhere" }}
        >
          {value || "-"}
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
  const loadProfile = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(
        "/farmer-portal/profile"
      );

      setProfile(response.data);
    } catch {
      setProfile(null);
      setError("Unable to load farmer profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const initials = profile?.farmerName
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <FarmerLayout>
      <Stack spacing={3}>

        {/* Page Header */}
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
            <Typography variant="h4" fontWeight={800}>
              My Profile
            </Typography>

            <Typography color="text.secondary" mt={1}>
              View your personal and dairy account
              information.
            </Typography>
          </Box>

          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadProfile}
            disabled={loading}
          >
            Refresh
          </Button>
        </Stack>

        {loading ? (
          <Box
            sx={{
              minHeight: "60vh",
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

            {/* Profile Banner */}
            <Paper
              elevation={0}
              sx={{
                borderRadius: 4,
                overflow: "hidden",
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Box
                sx={{
                  height: 180,
                  background:
                    "linear-gradient(135deg, #14532D, #16A34A)",
                  display: "flex",
                  justifyContent: "flex-end",
                  alignItems: "center",
                  px: 4,
                }}
              >
                <AgricultureIcon
                  sx={{
                    fontSize: 150,
                    color: "rgba(255,255,255,0.18)",
                  }}
                />
              </Box>

              <Box
                sx={{
                  px: { xs: 3, md: 4 },
                  pb: 4,
                }}
              >
                <Avatar
                  sx={{
                    width: 110,
                    height: 110,
                    mt: "-55px",
                    bgcolor: "#16A34A",
                    color: "#FFFFFF",
                    border: "5px solid",
                    borderColor: "background.paper",
                    fontSize: 38,
                    fontWeight: 800,
                    boxShadow: 3,
                  }}
                >
                  {initials || "F"}
                </Avatar>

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
                  mt={2}
                >
                  <Box>
                    <Typography
                      variant="h4"
                      fontWeight={800}
                    >
                      {profile.farmerName}
                    </Typography>

                    <Typography
                      color="text.secondary"
                      mt={0.5}
                    >
                      Farmer • DairyFlow
                    </Typography>

                    <Chip
                      icon={<BadgeIcon />}
                      label={`Farmer Code: ${
                        profile.farmerCode || "-"
                      }`}
                      color="success"
                      variant="outlined"
                      sx={{ mt: 2 }}
                    />
                  </Box>

                  <Chip
                    icon={<VerifiedUserIcon />}
                    label={
                      profile.active
                        ? "Active Farmer"
                        : "Inactive Farmer"
                    }
                    color={
                      profile.active
                        ? "success"
                        : "error"
                    }
                    sx={{ fontWeight: 700 }}
                  />
                </Stack>
              </Box>
            </Paper>

            {/* Personal Information */}
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 4,
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Typography
                variant="h6"
                fontWeight={700}
              >
                Personal Information
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                mt={0.5}
              >
                Your registered farmer details
              </Typography>

              <Divider sx={{ my: 3 }} />

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "repeat(2, 1fr)",
                  },
                  gap: 2,
                }}
              >
                <ProfileField
                  icon={<PersonIcon />}
                  label="Full Name"
                  value={profile.farmerName}
                />

                <ProfileField
                  icon={<BadgeIcon />}
                  label="Farmer Code"
                  value={profile.farmerCode}
                />

                <ProfileField
                  icon={<PhoneIcon />}
                  label="Registered Mobile Number"
                  value={profile.mobileNumber}
                />

                <ProfileField
                  icon={<LocationOnIcon />}
                  label="Village"
                  value={profile.village}
                />
              </Box>
            </Paper>

            {/* Account Information */}
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 4,
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Typography
                variant="h6"
                fontWeight={700}
              >
                Account Information
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                mt={0.5}
              >
                Your DairyFlow login account details
              </Typography>

              <Divider sx={{ my: 3 }} />

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "repeat(2, 1fr)",
                  },
                  gap: 2,
                }}
              >
                <ProfileField
                  icon={<PersonIcon />}
                  label="Login Username"
                  value={profile.username}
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
              </Box>

              <Button
                variant="contained"
                color="success"
                startIcon={<LockIcon />}
                onClick={() =>
                  navigate("/farmer/settings")
                }
                sx={{ mt: 3 }}
              >
                Change Password
              </Button>
            </Paper>

            {/* Information Notice */}
            <Alert severity="info">
              To update your name, mobile number,
              village or other registered details,
              please contact the dairy administrator.
            </Alert>
          </>
        ) : (
          <Alert severity="warning">
            No profile information found.
          </Alert>
        )}
      </Stack>
    </FarmerLayout>
  );
}