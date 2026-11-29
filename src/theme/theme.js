import { createTheme } from "@mui/material/styles";

const getTheme = (mode) =>
  createTheme({
    palette: {
      mode,

      primary: {
        main: "#2563EB",
      },

      secondary: {
        main: "#10B981",
      },

      background: {
        default: mode === "light" ? "#F4F7FE" : "#0F172A",
        paper: mode === "light" ? "#FFFFFF" : "#1E293B",
      },

      text: {
        primary: mode === "light" ? "#1E293B" : "#F1F5F9",
        secondary: mode === "light" ? "#64748B" : "#94A3B8",
      },
    },

    typography: {
      fontFamily: "Inter, sans-serif",

      h4: {
        fontFamily: "Poppins",
        fontWeight: 700,
      },

      h5: {
        fontFamily: "Poppins",
        fontWeight: 700,
      },

      h6: {
        fontFamily: "Poppins",
        fontWeight: 600,
      },
    },

    shape: {
      borderRadius: 16,
    },
  });

export default getTheme;