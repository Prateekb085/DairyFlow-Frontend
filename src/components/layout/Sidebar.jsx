
import { Link, useLocation } from "react-router-dom";

import {
  Box,
  Typography,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from "@mui/material";

import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import OpacityIcon from "@mui/icons-material/Opacity";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import PaymentsIcon from "@mui/icons-material/Payments";
import AssessmentIcon from "@mui/icons-material/Assessment";
import SettingsIcon from "@mui/icons-material/Settings";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";

const menus = [
  { name: "Dashboard", path: "/dashboard", icon: <DashboardIcon /> },
  { name: "Farmers", path: "/farmers", icon: <PeopleIcon /> },
  { name: "Milk Entries", path: "/milk", icon: <OpacityIcon /> },
  { name: "Milk Rates", path: "/rates", icon: <CurrencyRupeeIcon /> },
  { name: "Payments", path: "/payments", icon: <PaymentsIcon /> },
  { name: "Reports", path: "/reports", icon: <AssessmentIcon /> },
  { name: "Settings", path: "/settings", icon: <SettingsIcon /> },
{
    name: "Customer Bills",
    path: "/customer-bills",
    icon: <ReceiptLongIcon />,
},];

export default function Sidebar() {
  const location = useLocation();

  return (
    <Box
      sx={{
        width: 270,
        height: "100vh",
        bgcolor: "background.paper",
        position: "fixed",
        borderRight: "1px solid",
        borderColor: "divider",
        overflowY: "auto",
        transition: "background-color 0.3s ease",
      }}
    >
      <Box sx={{ p: 3 }}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 800,
            color: "primary.main",
            letterSpacing: 0.5,
          }}
        >
          🥛 DairyFlow
        </Typography>

        <Typography variant="body2" color="text.secondary">
          Milk Collection System
        </Typography>
      </Box>

      <List>
        {menus.map((menu) => (
          <ListItemButton
            component={Link}
            to={menu.path}
            key={menu.name}
            selected={location.pathname === menu.path}
            sx={{
              mx: 2,
              my: 0.8,
              py: 1.3,
              borderRadius: 3,
              color: "text.secondary",
              transition: "all 0.25s ease",

              "&:hover": {
                bgcolor: "action.hover",
                color: "primary.main",
                transform: "translateX(4px)",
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
}
