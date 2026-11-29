import { useState, useEffect } from "react";

import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  IconButton,
  Avatar,
  Stack,
  Menu,
  MenuItem,
  Divider,
  Tooltip,
  useTheme,
} from "@mui/material";

import MenuIcon from "@mui/icons-material/Menu";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import PersonIcon from "@mui/icons-material/Person";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";

import { useLocation, useNavigate } from "react-router-dom";

import api from "../../services/api";
import { useThemeMode } from "../../context/ThemeContext";
import { FARMER_DRAWER_WIDTH } from "./FarmerSidebar";

const pageTitles = {
  "/farmer/dashboard": "Dashboard",
  "/farmer/milk-history": "Milk Collection History",
  "/farmer/payments": "Payment History",
  "/farmer/profile": "My Profile",
  "/farmer/settings": "Settings",
};

export default function FarmerTopbar({ onMenuClick }) {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();

  const { toggleTheme } = useThemeMode();

  const [profile, setProfile] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);

  useEffect(() => {
    let cancelled = false;

    api
      .get("/farmer-portal/profile")
      .then((response) => {
        if (!cancelled) {
          setProfile(response.data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setProfile(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login", { replace: true });
  };

  const goTo = (path) => {
    setAnchorEl(null);
    navigate(path);
  };

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        width: {
          xs: "100%",
          md: `calc(100% - ${FARMER_DRAWER_WIDTH}px)`,
        },
        ml: {
          md: `${FARMER_DRAWER_WIDTH}px`,
        },
        bgcolor: "background.paper",
        color: "text.primary",
        borderBottom: "1px solid",
        borderColor: "divider",
      }}
    >
      <Toolbar sx={{ minHeight: "72px !important" }}>
        <IconButton
          onClick={onMenuClick}
          sx={{
            display: { xs: "flex", md: "none" },
            mr: 1,
          }}
        >
          <MenuIcon />
        </IconButton>

        <Typography
          variant="h6"
          fontWeight={700}
          sx={{ flexGrow: 1 }}
        >
          {pageTitles[location.pathname] || "Farmer Portal"}
        </Typography>

        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
        >
          <Tooltip title="Change theme">
            <IconButton onClick={toggleTheme}>
              {theme.palette.mode === "dark" ? (
                <LightModeIcon />
              ) : (
                <DarkModeIcon />
              )}
            </IconButton>
          </Tooltip>

          <Box
            sx={{
              display: { xs: "none", sm: "block" },
              textAlign: "right",
            }}
          >
            <Typography variant="body2" fontWeight={700}>
              {profile?.farmerName || "Farmer"}
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
            >
              Farmer Account
            </Typography>
          </Box>

          <IconButton
            onClick={(e) => setAnchorEl(e.currentTarget)}
          >
            <Avatar
              sx={{
                bgcolor: "#16A34A",
                width: 42,
                height: 42,
              }}
            >
              {profile?.farmerName?.charAt(0)?.toUpperCase()
                || "F"}
            </Avatar>
          </IconButton>
        </Stack>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
          slotProps={{
            paper: {
              sx: {
                mt: 1,
                minWidth: 200,
                borderRadius: 3,
              },
            },
          }}
        >
          <MenuItem onClick={() => goTo("/farmer/profile")}>
            <PersonIcon sx={{ mr: 2 }} />
            My Profile
          </MenuItem>

          <MenuItem onClick={() => goTo("/farmer/settings")}>
            <SettingsIcon sx={{ mr: 2 }} />
            Settings
          </MenuItem>

          <Divider />

          <MenuItem onClick={logout} sx={{ color: "error.main" }}>
            <LogoutIcon sx={{ mr: 2 }} />
            Logout
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}