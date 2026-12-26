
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

import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import api from "../../services/api";

import {
  useThemeMode,
} from "../../context/ThemeContext";

import {
  FARMER_DRAWER_WIDTH,
} from "./FarmerSidebar";

const pageTitles = {
  "/farmer/dashboard": "Dashboard",
  "/farmer/milk-history": "Milk Collection History",
  "/farmer/payments": "Payment History",
  "/farmer/profile": "My Profile",
  "/farmer/settings": "Settings",
};

const mobileTitles = {
  "/farmer/dashboard": "Dashboard",
  "/farmer/milk-history": "Milk History",
  "/farmer/payments": "Payments",
  "/farmer/profile": "My Profile",
  "/farmer/settings": "Settings",
};

export default function FarmerTopbar({
  onMenuClick,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();

  const { toggleTheme } = useThemeMode();

  const [profile, setProfile] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);

  const isDark = theme.palette.mode === "dark";

  // Load Farmer Profile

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

  // Logout

  const logout = () => {
    setAnchorEl(null);

    localStorage.removeItem("token");
    localStorage.removeItem("role");

    navigate("/login", { replace: true });
  };

  // Navigation

  const goTo = (path) => {
    setAnchorEl(null);
    navigate(path);
  };

  const farmerName =
    profile?.farmerName || "Farmer";

  const initials =
    farmerName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((name) => name.charAt(0))
      .join("")
      .toUpperCase() || "F";

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        width: {
          xs: "100%",
          md: `calc(100% - ${FARMER_DRAWER_WIDTH}px)`,
        },

        right: 0,
        left: "auto",

        bgcolor: "background.paper",
        color: "text.primary",
        backgroundImage: "none",

        borderBottom: "1px solid",
        borderColor: "divider",

        zIndex: (theme) =>
          theme.zIndex.drawer - 1,
      }}
    >
      <Toolbar
        disableGutters
        sx={{
          minHeight: {
            xs: "64px !important",
            md: "72px !important",
          },

          px: {
            xs: 1,
            sm: 2,
            md: 3,
          },

          gap: {
            xs: 0.5,
            md: 2,
          },

          width: "100%",
          boxSizing: "border-box",
        }}
      >
        {/* Mobile Menu */}

        <IconButton
          onClick={onMenuClick}
          aria-label="Open navigation"
          sx={{
            display: {
              xs: "inline-flex",
              md: "none",
            },

            width: 40,
            height: 40,
            flexShrink: 0,
            color: "text.primary",
          }}
        >
          <MenuIcon />
        </IconButton>

        {/* Responsive Page Title */}

        <Box
          sx={{
            flex: 1,
            minWidth: 0,
          }}
        >
          <Typography
            fontWeight={700}
            noWrap
            sx={{
              display: {
                xs: "block",
                sm: "none",
              },
              fontSize: "1rem",
            }}
          >
            {mobileTitles[location.pathname] ||
              "Farmer Portal"}
          </Typography>

          <Typography
            fontWeight={700}
            noWrap
            sx={{
              display: {
                xs: "none",
                sm: "block",
              },

              fontSize: {
                sm: "1.15rem",
                md: "1.25rem",
              },
            }}
          >
            {pageTitles[location.pathname] ||
              "Farmer Portal"}
          </Typography>
        </Box>

        {/* Right Side Controls */}

        <Stack
          direction="row"
          alignItems="center"
          spacing={{
            xs: 0.25,
            sm: 1,
            md: 1.5,
          }}
          sx={{ flexShrink: 0 }}
        >
          {/* Theme Toggle */}

          <Tooltip
            title={
              isDark
                ? "Switch to light mode"
                : "Switch to dark mode"
            }
          >
            <IconButton
              onClick={toggleTheme}
              aria-label={
                isDark
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              sx={{
                width: {
                  xs: 40,
                  md: 44,
                },
                height: {
                  xs: 40,
                  md: 44,
                },
                color: "text.primary",
              }}
            >
              {isDark ? (
                <LightModeIcon />
              ) : (
                <DarkModeIcon />
              )}
            </IconButton>
          </Tooltip>

          {/* Farmer Name */}

          <Box
            sx={{
              display: {
                xs: "none",
                sm: "block",
              },
              textAlign: "right",
              minWidth: 0,
              maxWidth: {
                sm: 120,
                lg: 200,
              },
            }}
          >
            <Typography
              variant="body2"
              fontWeight={700}
              noWrap
            >
              {farmerName}
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
            >
              Farmer Account
            </Typography>
          </Box>

          {/* Profile Avatar */}

          <IconButton
            onClick={(event) =>
              setAnchorEl(event.currentTarget)
            }
            aria-label="Open profile menu"
            aria-haspopup="menu"
            aria-expanded={Boolean(anchorEl)}
            sx={{
              p: {
                xs: 0.5,
                md: 0.75,
              },
              flexShrink: 0,
            }}
          >
            <Avatar
              sx={{
                bgcolor: "#16A34A",
                color: "#FFFFFF",

                width: {
                  xs: 36,
                  md: 42,
                },

                height: {
                  xs: 36,
                  md: 42,
                },

                fontSize: {
                  xs: "0.85rem",
                  md: "1rem",
                },

                fontWeight: 700,
              }}
            >
              {initials}
            </Avatar>
          </IconButton>
        </Stack>

        {/* Profile Dropdown */}

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
          anchorOrigin={{
            vertical: "bottom",
            horizontal: "right",
          }}
          transformOrigin={{
            vertical: "top",
            horizontal: "right",
          }}
          slotProps={{
            paper: {
              sx: {
                mt: 1,
                width: 240,
                maxWidth: "calc(100vw - 24px)",
                borderRadius: "14px",
                bgcolor: "background.paper",
                backgroundImage: "none",
                border: "1px solid",
                borderColor: "divider",
              },
            },
          }}
        >
          {/* Profile Information */}

          <Box
            sx={{
              px: 2,
              py: 1.5,
            }}
          >
            <Stack
              direction="row"
              spacing={1.5}
              alignItems="center"
            >
              <Avatar
                sx={{
                  bgcolor: "#16A34A",
                  color: "#FFFFFF",
                  width: 42,
                  height: 42,
                  fontWeight: 700,
                }}
              >
                {initials}
              </Avatar>

              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant="body2"
                  fontWeight={700}
                  sx={{
                    overflowWrap: "anywhere",
                  }}
                >
                  {farmerName}
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  Farmer Account
                </Typography>
              </Box>
            </Stack>
          </Box>

          <Divider />

          <MenuItem
            onClick={() =>
              goTo("/farmer/profile")
            }
            sx={{ minHeight: 46 }}
          >
            <PersonIcon
              sx={{
                mr: 2,
                color: "text.secondary",
              }}
            />

            My Profile
          </MenuItem>

          <MenuItem
            onClick={() =>
              goTo("/farmer/settings")
            }
            sx={{ minHeight: 46 }}
          >
            <SettingsIcon
              sx={{
                mr: 2,
                color: "text.secondary",
              }}
            />

            Settings
          </MenuItem>

          <Divider />

          <MenuItem
            onClick={logout}
            sx={{
              color: "error.main",
              minHeight: 46,
            }}
          >
            <LogoutIcon sx={{ mr: 2 }} />
            Logout
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}
