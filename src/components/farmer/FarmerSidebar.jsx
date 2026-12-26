
import {
  Box,
  Drawer,
  Typography,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Stack,
  IconButton,
} from "@mui/material";

import DashboardIcon from "@mui/icons-material/Dashboard";
import WaterDropIcon from "@mui/icons-material/WaterDrop";
import PaymentsIcon from "@mui/icons-material/Payments";
import PersonIcon from "@mui/icons-material/Person";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";
import AgricultureIcon from "@mui/icons-material/Agriculture";
import CloseIcon from "@mui/icons-material/Close";

import {
  useLocation,
  useNavigate,
} from "react-router-dom";

export const FARMER_DRAWER_WIDTH = 260;

const menuItems = [
  {
    label: "Dashboard",
    path: "/farmer/dashboard",
    icon: <DashboardIcon />,
  },
  {
    label: "Milk History",
    path: "/farmer/milk-history",
    icon: <WaterDropIcon />,
  },
  {
    label: "Payments",
    path: "/farmer/payments",
    icon: <PaymentsIcon />,
  },
  {
    label: "My Profile",
    path: "/farmer/profile",
    icon: <PersonIcon />,
  },
  {
    label: "Settings",
    path: "/farmer/settings",
    icon: <SettingsIcon />,
  },
];

export default function FarmerSidebar({
  mobileOpen,
  onClose,
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");

    onClose?.();

    navigate("/login", { replace: true });
  };

  const drawerContent = (
    <Box
      sx={{
        height: "100%",
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        bgcolor: "#0F172A",
        color: "#FFFFFF",
        overflow: "hidden",
      }}
    >
      {/* Logo */}

      <Stack
        direction="row"
        alignItems="center"
        spacing={1.5}
        sx={{
          px: 2,
          py: 2.5,
          flexShrink: 0,
        }}
      >
        <Box
          sx={{
            bgcolor: "#16A34A",
            borderRadius: "12px",
            width: 44,
            height: 44,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <AgricultureIcon
            sx={{ fontSize: 28 }}
          />
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            fontWeight={800}
            sx={{ fontSize: "1.3rem" }}
          >
            DairyFlow
          </Typography>

          <Typography
            variant="caption"
            color="#94A3B8"
            sx={{
              fontSize: "0.65rem",
              letterSpacing: 1,
            }}
          >
            FARMER PORTAL
          </Typography>
        </Box>

        <IconButton
          onClick={onClose}
          aria-label="Close navigation"
          sx={{
            display: {
              xs: "inline-flex",
              md: "none",
            },
            color: "#CBD5E1",
            p: 0.75,
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Stack>

      <Divider sx={{ borderColor: "#334155" }} />

      {/* Navigation */}

      <Box
        component="nav"
        aria-label="Farmer navigation"
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          overscrollBehavior: "contain",
        }}
      >
        <Typography
          variant="caption"
          sx={{
            display: "block",
            px: 2.5,
            pt: 2.5,
            pb: 1,
            color: "#94A3B8",
            letterSpacing: 1.5,
            fontSize: "0.7rem",
          }}
        >
          MAIN MENU
        </Typography>

        <List sx={{ px: 1.5, py: 1 }}>
          {menuItems.map((item) => {
            const active =
              location.pathname === item.path;

            return (
              <ListItemButton
                key={item.path}
                selected={active}
                aria-current={
                  active ? "page" : undefined
                }
                onClick={() => {
                  navigate(item.path);
                  onClose?.();
                }}
                sx={{
                  mb: 0.75,
                  px: 1.75,
                  py: 1.4,
                  minHeight: 48,
                  borderRadius: "12px",
                  color: active
                    ? "#FFFFFF"
                    : "#CBD5E1",
                  transition: "0.2s",

                  "&.Mui-selected": {
                    bgcolor: "#16A34A",
                    color: "#FFFFFF",
                  },

                  "&.Mui-selected:hover": {
                    bgcolor: "#15803D",
                  },

                  "&:hover": {
                    bgcolor: "#1E293B",
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: "inherit",
                    minWidth: 38,
                  }}
                >
                  {item.icon}
                </ListItemIcon>

                <ListItemText
                  primary={item.label}
                  slotProps={{
                    primary: {
                      fontSize: "0.9rem",
                      fontWeight: active ? 700 : 500,
                    },
                  }}
                />
              </ListItemButton>
            );
          })}
        </List>
      </Box>

      {/* Logout */}

      <Box
        sx={{
          flexShrink: 0,
          pb: "env(safe-area-inset-bottom, 0px)",
        }}
      >
        <Divider sx={{ borderColor: "#334155" }} />

        <List sx={{ p: 1.5 }}>
          <ListItemButton
            onClick={logout}
            sx={{
              minHeight: 48,
              borderRadius: "12px",
              color: "#F87171",

              "&:hover": {
                bgcolor: "#7F1D1D",
                color: "#FFFFFF",
              },
            }}
          >
            <ListItemIcon
              sx={{
                color: "inherit",
                minWidth: 38,
              }}
            >
              <LogoutIcon />
            </ListItemIcon>

            <ListItemText primary="Logout" />
          </ListItemButton>
        </List>

        <Typography
          variant="caption"
          textAlign="center"
          color="#94A3B8"
          sx={{
            display: "block",
            pb: 2,
            fontSize: "0.7rem",
          }}
        >
          DairyFlow Farmer Portal
        </Typography>
      </Box>
    </Box>
  );

  return (
    <>
      {/* Desktop Sidebar */}

      <Drawer
        variant="permanent"
        sx={{
          display: {
            xs: "none",
            md: "block",
          },

          width: 0,
          flexShrink: 0,

          "& .MuiDrawer-paper": {
            width: FARMER_DRAWER_WIDTH,
            boxSizing: "border-box",
            border: "none",
            backgroundImage: "none",
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Mobile Sidebar */}

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: {
            xs: "block",
            md: "none",
          },

          "& .MuiDrawer-paper": {
            width: FARMER_DRAWER_WIDTH,
            maxWidth: "85vw",
            boxSizing: "border-box",
            border: "none",
            backgroundImage: "none",
          },
        }}
      >
        {drawerContent}
      </Drawer>
    </>
  );
}
