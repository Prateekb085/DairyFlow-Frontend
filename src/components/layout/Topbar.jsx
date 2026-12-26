import { useState } from "react";

import {
  AppBar,
  Toolbar,
  Typography,
  Avatar,
  Box,
  IconButton,
  TextField,
  InputAdornment,
  Button,
  Menu,
  MenuItem,
  Divider,
  Tooltip,
  Autocomplete,
  ListItemIcon,
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import SettingsIcon from "@mui/icons-material/Settings";

import { useNavigate, useLocation } from "react-router-dom";
import { useThemeMode } from "../../context/ThemeContext";

const pages = [
  { label: "Dashboard", path: "/dashboard" },
  { label: "Farmers", path: "/farmers" },
  { label: "Milk Entries", path: "/milk" },
  { label: "Milk Rates", path: "/rates" },
  { label: "Payments", path: "/payments" },
  { label: "Customer Bills", path: "/customer-bills" },
  { label: "Reports", path: "/reports" },
  { label: "Settings", path: "/settings" },
];

export default function Topbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const { mode, toggleTheme } = useThemeMode();

  const [profileAnchor, setProfileAnchor] = useState(null);
  const [notificationAnchor, setNotificationAnchor] =
    useState(null);

  const pageTitle =
    pages.find((page) => page.path === location.pathname)
      ?.label || "DairyFlow";

 const handleLogout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");

  navigate("/login", { replace: true });
};

  const openSettings = () => {
    setProfileAnchor(null);
    navigate("/settings");
  };

  return (
    <AppBar
      position="fixed"
      elevation={0}
      color="inherit"
      sx={{
        width: "calc(100% - 270px)",
        ml: "270px",
        borderBottom: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
      }}
    >
      <Toolbar sx={{ minHeight: "72px !important" }}>

        {/* Dynamic Page Title */}

        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            flexGrow: 1,
          }}
        >
          {pageTitle}
        </Typography>

        {/* Global Module Search */}

        <Autocomplete
          key={location.pathname}
          options={pages}
          getOptionLabel={(option) => option.label}
          onChange={(event, selectedPage) => {
            if (selectedPage) {
              navigate(selectedPage.path);
            }
          }}
          sx={{
            width: 250,
            mr: 3,
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              size="small"
              placeholder="Search..."
              InputProps={{
                ...params.InputProps,
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          )}
        />

        {/* Dark / Light Mode */}

        <Tooltip
          title={
            mode === "light"
              ? "Enable Dark Mode"
              : "Enable Light Mode"
          }
        >
          <IconButton
            onClick={toggleTheme}
            aria-label="Toggle colour theme"
          >
            {mode === "light" ? (
              <DarkModeOutlinedIcon />
            ) : (
              <LightModeOutlinedIcon />
            )}
          </IconButton>
        </Tooltip>

        {/* Notifications */}

        <Tooltip title="Notifications">
          <IconButton
            sx={{ mx: 1 }}
            aria-label="Notifications"
            onClick={(event) =>
              setNotificationAnchor(event.currentTarget)
            }
          >
            <NotificationsNoneIcon />
          </IconButton>
        </Tooltip>

        <Menu
          anchorEl={notificationAnchor}
          open={Boolean(notificationAnchor)}
          onClose={() => setNotificationAnchor(null)}
          slotProps={{
            paper: {
              sx: { width: 320, mt: 1 },
            },
          }}
        >
          <Box sx={{ px: 2, py: 1 }}>
            <Typography variant="h6">
              Notifications
            </Typography>
          </Box>

          <Divider />

          <Box sx={{ p: 3, textAlign: "center" }}>
            <NotificationsNoneIcon
              sx={{ fontSize: 42, color: "text.secondary" }}
            />

            <Typography color="text.secondary">
              Notification service not connected yet
            </Typography>
          </Box>
        </Menu>

        {/* Profile */}

        <Tooltip title="Admin Profile">
          <IconButton
            aria-label="Admin profile"
            onClick={(event) =>
              setProfileAnchor(event.currentTarget)
            }
            sx={{ mr: 2 }}
          >
            <Avatar sx={{ bgcolor: "primary.main" }}>
              A
            </Avatar>
          </IconButton>
        </Tooltip>

        <Menu
          anchorEl={profileAnchor}
          open={Boolean(profileAnchor)}
          onClose={() => setProfileAnchor(null)}
          slotProps={{
            paper: {
              sx: { width: 230, mt: 1 },
            },
          }}
        >
          <Box sx={{ px: 2, py: 1.5 }}>
            <Typography fontWeight={700}>
              Administrator
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
            >
              DairyFlow Admin
            </Typography>
          </Box>

          <Divider />

          <MenuItem onClick={openSettings}>
            <ListItemIcon>
              <PersonOutlineIcon fontSize="small" />
            </ListItemIcon>
            My Profile / Settings
          </MenuItem>

          <MenuItem onClick={openSettings}>
            <ListItemIcon>
              <SettingsIcon fontSize="small" />
            </ListItemIcon>
            Account Settings
          </MenuItem>

          <Divider />

          <MenuItem
            onClick={handleLogout}
            sx={{ color: "error.main" }}
          >
            <ListItemIcon>
              <LogoutIcon color="error" fontSize="small" />
            </ListItemIcon>
            Logout
          </MenuItem>
        </Menu>

        {/* Logout Button */}

        <Button
          variant="outlined"
          color="error"
          startIcon={<LogoutIcon />}
          onClick={handleLogout}
        >
          Logout
        </Button>

      </Toolbar>
    </AppBar>
  );
}