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
} from "@mui/material";

import DashboardIcon from "@mui/icons-material/Dashboard";
import WaterDropIcon from "@mui/icons-material/WaterDrop";
import PaymentsIcon from "@mui/icons-material/Payments";
import PersonIcon from "@mui/icons-material/Person";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";
import AgricultureIcon from "@mui/icons-material/Agriculture";

import { useLocation, useNavigate } from "react-router-dom";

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
    navigate("/login", { replace: true });
  };

  const drawerContent = (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: "#0F172A",
        color: "#FFFFFF",
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={2}
        sx={{ p: 3 }}
      >
        <Box
          sx={{
            bgcolor: "#16A34A",
            borderRadius: 3,
            p: 1.2,
            display: "flex",
          }}
        >
          <AgricultureIcon fontSize="large" />
        </Box>

        <Box>
          <Typography variant="h5" fontWeight={800}>
            DairyFlow
          </Typography>

          <Typography
            variant="caption"
            color="#94A3B8"
            letterSpacing={1.5}
          >
            FARMER PORTAL
          </Typography>
        </Box>
      </Stack>

      <Divider sx={{ borderColor: "#334155" }} />

      <Typography
        variant="caption"
        sx={{
          px: 3,
          pt: 3,
          pb: 1,
          color: "#94A3B8",
          letterSpacing: 1.5,
        }}
      >
        MAIN MENU
      </Typography>

      <List sx={{ px: 2 }}>
        {menuItems.map((item) => {
          const active = location.pathname === item.path;

          return (
            <ListItemButton
              key={item.path}
              onClick={() => {
                navigate(item.path);
                onClose?.();
              }}
              sx={{
                mb: 1,
                py: 1.5,
                borderRadius: 3,
                bgcolor: active
                  ? "#16A34A"
                  : "transparent",
                color: active ? "#FFFFFF" : "#CBD5E1",
                transition: "0.2s",
                "&:hover": {
                  bgcolor: active
                    ? "#15803D"
                    : "#1E293B",
                },
              }}
            >
              <ListItemIcon
                sx={{
                  color: "inherit",
                  minWidth: 42,
                }}
              >
                {item.icon}
              </ListItemIcon>

              <ListItemText primary={item.label} />
            </ListItemButton>
          );
        })}
      </List>

      <Box sx={{ flexGrow: 1 }} />

      <Divider sx={{ borderColor: "#334155" }} />

      <List sx={{ p: 2 }}>
        <ListItemButton
          onClick={logout}
          sx={{
            borderRadius: 3,
            color: "#F87171",
            "&:hover": {
              bgcolor: "#7F1D1D",
              color: "#FFFFFF",
            },
          }}
        >
          <ListItemIcon sx={{ color: "inherit" }}>
            <LogoutIcon />
          </ListItemIcon>

          <ListItemText primary="Logout" />
        </ListItemButton>
      </List>

      <Typography
        variant="caption"
        textAlign="center"
        color="#64748B"
        sx={{ pb: 2 }}
      >
        DairyFlow Farmer Portal
      </Typography>
    </Box>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          "& .MuiDrawer-paper": {
            width: FARMER_DRAWER_WIDTH,
            boxSizing: "border-box",
            border: "none",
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
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            width: FARMER_DRAWER_WIDTH,
            border: "none",
          },
        }}
      >
        {drawerContent}
      </Drawer>
    </>
  );
}