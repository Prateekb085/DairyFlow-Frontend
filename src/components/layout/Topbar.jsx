import { useState } from "react";

import {
  AppBar,
  Toolbar,
  Typography,
  Avatar,
  Box,
  IconButton,
  TextField,
  Button,
  Menu,
  MenuItem,
  Divider,
  Tooltip,
  Autocomplete,
  ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import SettingsIcon from "@mui/icons-material/Settings";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";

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

export default function Topbar({ onMenuClick }) {
  const navigate = useNavigate();
  const location = useLocation();

  const { mode, toggleTheme } = useThemeMode();

  const [profileAnchor, setProfileAnchor] = useState(null);
  const [notificationAnchor, setNotificationAnchor] =
    useState(null);

  const [searchOpen, setSearchOpen] = useState(false);

  const pageTitle =
    pages.find((page) => page.path === location.pathname)
      ?.label || "DairyFlow";

  const handleLogout = () => {
    setProfileAnchor(null);

    localStorage.removeItem("token");
    localStorage.removeItem("role");

    navigate("/login", { replace: true });
  };

  const openSettings = () => {
    setProfileAnchor(null);
    navigate("/settings");
  };

  const handlePageSearch = (event, selectedPage) => {
    if (selectedPage) {
      setSearchOpen(false);
      navigate(selectedPage.path);
    }
  };

  return (
    <>
      <AppBar
        position="fixed"
        elevation={0}
        color="inherit"
        sx={{
          width: {
            xs: "100%",
            md: "calc(100% - 270px)",
          },
          right: 0,
          left: "auto",
          borderBottom: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
          backgroundImage: "none",
        }}
      >
        <Toolbar
          disableGutters
          sx={{
            minHeight: "72px !important",
            px: {
              xs: 1,
              sm: 2,
              md: 3,
            },
            gap: {
              xs: 0.25,
              sm: 1,
            },
          }}
        >
          {/* Mobile Hamburger Menu */}

          <IconButton
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            sx={{
              display: {
                xs: "inline-flex",
                md: "none",
              },
              color: "text.primary",
              flexShrink: 0,
            }}
          >
            <MenuIcon />
          </IconButton>

          {/* Dynamic Page Title */}

          <Typography
            variant="h5"
            noWrap
            sx={{
              fontWeight: 700,
              flexGrow: 1,
              minWidth: 0,
              fontSize: {
                xs: "1rem",
                sm: "1.25rem",
                md: "1.5rem",
              },
            }}
          >
            {pageTitle}
          </Typography>

          {/* Desktop Global Search */}

          <Autocomplete
            key={location.pathname}
            options={pages}
            getOptionLabel={(option) => option.label}
            onChange={handlePageSearch}
            sx={{
              display: {
                xs: "none",
                lg: "flex",
              },
              width: {
                lg: 220,
                xl: 250,
              },
              mr: 1,
              flexShrink: 0,
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                size="small"
                placeholder="Search..."
              />
            )}
          />

          {/* Mobile and Tablet Search */}

          <Tooltip title="Search modules">
            <IconButton
              aria-label="Search modules"
              onClick={() => setSearchOpen(true)}
              sx={{
                display: {
                  xs: "inline-flex",
                  lg: "none",
                },
                flexShrink: 0,
              }}
            >
              <SearchIcon />
            </IconButton>
          </Tooltip>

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
              sx={{ flexShrink: 0 }}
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
              aria-label="Notifications"
              onClick={(event) =>
                setNotificationAnchor(event.currentTarget)
              }
              sx={{ flexShrink: 0 }}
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
                sx: {
                  width: 320,
                  maxWidth: "calc(100vw - 32px)",
                  mt: 1,
                },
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
                sx={{
                  fontSize: 42,
                  color: "text.secondary",
                }}
              />

              <Typography color="text.secondary">
                Notification service not connected yet
              </Typography>
            </Box>
          </Menu>

          {/* Admin Profile */}

          <Tooltip title="Admin Profile">
            <IconButton
              aria-label="Admin profile"
              onClick={(event) =>
                setProfileAnchor(event.currentTarget)
              }
              sx={{
                flexShrink: 0,
                p: {
                  xs: 0.5,
                  md: 1,
                },
              }}
            >
              <Avatar
                sx={{
                  bgcolor: "primary.main",
                  width: {
                    xs: 32,
                    md: 40,
                  },
                  height: {
                    xs: 32,
                    md: 40,
                  },
                  fontSize: {
                    xs: "0.9rem",
                    md: "1rem",
                  },
                }}
              >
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
                sx: {
                  width: 230,
                  maxWidth: "calc(100vw - 32px)",
                  mt: 1,
                },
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
                <LogoutIcon
                  color="error"
                  fontSize="small"
                />
              </ListItemIcon>
              Logout
            </MenuItem>
          </Menu>

          {/* Desktop Logout Button */}

          <Button
            variant="outlined"
            color="error"
            startIcon={<LogoutIcon />}
            onClick={handleLogout}
            sx={{
              display: {
                xs: "none",
                lg: "inline-flex",
              },
              flexShrink: 0,
              ml: 1,
            }}
          >
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      {/* Mobile Search Dialog */}

      <Dialog
  open={searchOpen}
  onClose={() => setSearchOpen(false)}
  fullWidth
  maxWidth="xs"
  sx={{
    "& .MuiDialog-container": {
      alignItems: "flex-start",
    },
    "& .MuiDialog-paper": {
      mt: "84px",
      mx: 2,
      width: "calc(100% - 32px)",
      borderRadius: "16px",
      backgroundImage: "none",
    },
  }}
>
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          Search Modules

          <IconButton
            aria-label="Close search"
            onClick={() => setSearchOpen(false)}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pb: 3, pt: "8px !important" }}>
          <Autocomplete
            options={pages}
            getOptionLabel={(option) => option.label}
            onChange={handlePageSearch}
            fullWidth
            openOnFocus
            renderInput={(params) => (
              <TextField
                {...params}
                autoFocus
                placeholder="Search pages..."
                size="small"
              />
            )}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
