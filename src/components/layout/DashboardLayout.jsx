import { Box } from "@mui/material";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function DashboardLayout({ children }) {
  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        bgcolor: "background.default",
        color: "text.primary",
        transition: "background-color 0.3s ease",
      }}
    >
      <Sidebar />

      <Box
        sx={{
          flexGrow: 1,
          ml: "270px",
          minWidth: 0,
        }}
      >
        <Topbar />

        <Box
          sx={{
            p: 3,
            mt: "72px",
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}