import { useState } from "react";
import { Box } from "@mui/material";

import FarmerSidebar, {
  FARMER_DRAWER_WIDTH,
} from "./FarmerSidebar";

import FarmerTopbar from "./FarmerTopbar";

export default function FarmerLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        bgcolor: "background.default",
      }}
    >
      <FarmerSidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <FarmerTopbar
        onMenuClick={() => setMobileOpen(true)}
      />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          ml: {
            xs: 0,
            md: `${FARMER_DRAWER_WIDTH}px`,
          },
          mt: "72px",
          p: {
            xs: 2,
            sm: 3,
            lg: 4,
          },
        }}
      >
        {children}
      </Box>
    </Box>
  );
}