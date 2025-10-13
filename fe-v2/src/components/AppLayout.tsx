// src/components/AppLayout.tsx
import { Outlet } from "react-router-dom";
import { Box } from "@mui/material";
import Navbar from "./Navbar";

export default function AppLayout() {
  return (
    <Box
      sx={{
        p: 0,
        display: "flex",
        flex: 1,
        flexDirection: "column",
        backgroundColor: "#fff",
        height: "100vh",
        color: "#000",
      }}
    >
      <Navbar />
      <Box
        sx={{
          display: "flex",
          flex: 1,
          p: 4,
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
