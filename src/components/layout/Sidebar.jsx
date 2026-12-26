
import { Link, useLocation } from "react-router-dom";

import {
  Box,
  Typography,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Drawer,
  IconButton,
} from "@mui/material";

import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import OpacityIcon from "@mui/icons-material/Opacity";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import PaymentsIcon from "@mui/icons-material/Payments";
import AssessmentIcon from "@mui/icons-material/Assessment";
import SettingsIcon from "@mui/icons-material/Settings";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import CloseIcon from "@mui/icons-material/Close";

const drawerWidth = 270;

const menus = [
  { name: "Dashboard", path: "/dashboard", icon: <DashboardIcon /> },
  { name: "Farmers", path: "/farmers", icon: <PeopleIcon /> },
  { name: "Milk Entries", path: "/milk", icon: <OpacityIcon /> },
  { name: "Milk Rates", path: "/rates", icon: <CurrencyRupeeIcon /> },
  { name: "Payments", path: "/payments", icon: <PaymentsIcon /> },
  {
    name: "Customer Bills",
    path: "/customer-bills",
    icon: <ReceiptLongIcon />,
  },
  { name: "Reports", path: "/reports", icon: <AssessmentIcon /> },
  { name: "Settings", path: "/settings", icon: <SettingsIcon /> },
];

export default function Sidebar({ mobileOpen = false, onClose }) {
  const location = useLocation();

  const drawerContent = (isMobile) => (
    <Box
      component="nav"
      aria-label="Main navigation"
      sx={{
        width: "100%",
        minHeight: "100%",
        bgcolor: "background.paper",
        color: "text.primary",
        transition: "background-color 0.3s ease",
      }}
    >
      {/* Logo and application name */}
      <Box sx={{ p: 3 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: "primary.main",
              letterSpacing: 0.5,
              fontSize: {
                xs: "1.6rem",
                md: "2rem",
              },
            }}
          >
            🥛 DairyFlow
          </Typography>

          {isMobile && (
            <IconButton
              onClick={onClose}
              aria-label="Close navigation menu"
              size="small"
            >
              <CloseIcon />
            </IconButton>
          )}
        </Box>

        <Typography variant="body2" color="text.secondary">
          Milk Collection System
        </Typography>
      </Box>

      {/* Navigation menus */}
      <List>
        {menus.map((menu) => (
          <ListItemButton
            component={Link}
            to={menu.path}
            key={menu.name}
            selected={location.pathname === menu.path}
            onClick={isMobile ? onClose : undefined}
            sx={{
              mx: 2,
              my: 0.8,
              py: 1.3,
              minHeight: 48,
              borderRadius: 3,
              color: "text.secondary",
              transition: "all 0.25s ease",

              "&:hover": {
                bgcolor: "action.hover",
                color: "primary.main",
                transform: {
                  xs: "none",
                  md: "translateX(4px)",
                },
              },

              "&.Mui-selected": {
                bgcolor: "primary.main",
                color: "#FFFFFF",
              },

              "&.Mui-selected:hover": {
                bgcolor: "primary.dark",
              },
            }}
          >
            <ListItemIcon
              sx={{
                color: "inherit",
                minWidth: 40,
              }}
            >
              {menu.icon}
            </ListItemIcon>

            <ListItemText primary={menu.name} />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <Box
        sx={{
          display: {
            xs: "none",
            md: "block",
          },
          width: drawerWidth,
          height: "100vh",
          position: "fixed",
          top: 0,
          left: 0,
          bgcolor: "background.paper",
          borderRight: "1px solid",
          borderColor: "divider",
          overflowY: "auto",
          boxSizing: "border-box",
          transition: "background-color 0.3s ease",
        }}
      >
        {drawerContent(false)}
      </Box>

      {/* Mobile Sidebar */}
      <Drawer
        variant="temporary"
        anchor="left"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: {
            xs: "block",
            md: "none",
          },

          "& .MuiDrawer-paper": {
            width: drawerWidth,
            maxWidth: "85vw",
            boxSizing: "border-box",
            bgcolor: "background.paper",
            backgroundImage: "none",
            borderRight: "1px solid",
            borderColor: "divider",
          },
        }}
      >
        {drawerContent(true)}
      </Drawer>
    </>
  );
}
