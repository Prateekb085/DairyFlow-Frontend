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
        width: "100%",
        minWidth: 0,
        minHeight: "100dvh",
        bgcolor: "background.default",
        color: "text.primary",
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
          flex: 1,
          minWidth: 0,

          width: {
            xs: "100%",
            md: `calc(100% - ${FARMER_DRAWER_WIDTH}px)`,
          },

          ml: {
            xs: 0,
            md: `${FARMER_DRAWER_WIDTH}px`,
          },

          mt: {
            xs: "64px",
            md: "72px",
          },

          px: {
            xs: 1.5,
            sm: 2.5,
            lg: 4,
          },

          pt: {
            xs: 2,
            md: 3,
          },

          pb: "calc(24px + env(safe-area-inset-bottom, 0px))",

          boxSizing: "border-box",

          "& > *": {
            minWidth: 0,
            maxWidth: "100%",
          },
        }}
      >
        {children}
      </Box>
    </Box>
  );
}