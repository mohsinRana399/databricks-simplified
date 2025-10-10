import {
  Box,
  Button,
  CircularProgress,
  Typography,
  useTheme,
} from "@mui/material";
import React from "react";

interface ConnectionStatusProps {
  loading: boolean;
  databricksConnected: boolean;
  initializeApp: () => Promise<void>;
}

const ConnectionStatus: React.FC<ConnectionStatusProps> = ({
  loading,
  databricksConnected,
  initializeApp,
}) => {
  const theme = useTheme();

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 2,
          mb: 2,
          p: 1.5,
          borderRadius: 2,
          backgroundColor: theme.palette.primary.dark,
        }}
      >
        <CircularProgress size={20} color="primary" />
        <Typography variant="body1" color={theme.palette.primary.contrastText}>
          Connecting to Databricks...
        </Typography>
      </Box>
    );
  }

  const connectedColor = theme.palette.success.main;
  const disconnectedColor = theme.palette.error.main;

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 2,
        mb: 2,
        p: 1.5,
        borderRadius: 2,
        bgcolor: databricksConnected
          ? theme.palette.success.main + "33" // faint green tint
          : theme.palette.error.light + "22", // faint red tint
        border: `1px solid ${
          databricksConnected ? connectedColor : theme.palette.error.light
        }`,
        transition: "all 0.3s ease",
      }}
    >
      {/* Status dot */}
      <Box
        sx={{
          width: 12,
          height: 12,
          borderRadius: "50%",
          backgroundColor: databricksConnected
            ? connectedColor
            : disconnectedColor,
          boxShadow: `0 0 6px ${
            databricksConnected ? connectedColor : disconnectedColor
          }`,
          animation: "pulse 1.5s infinite",
          "@keyframes pulse": {
            "0%, 100%": { transform: "scale(1)" },
            "50%": { transform: "scale(1.3)" },
          },
        }}
      />
      <Typography
        variant="body1"
        sx={{
          fontWeight: 500,
          color: databricksConnected ? connectedColor : disconnectedColor,
        }}
      >
        {databricksConnected ? "Connected to Databricks" : "Disconnected"}
      </Typography>

      {!databricksConnected && (
        <Button
          variant="outlined"
          color="secondary"
          size="small"
          onClick={initializeApp}
          sx={{ ml: "auto" }}
        >
          Retry
        </Button>
      )}
    </Box>
  );
};

export default ConnectionStatus;
