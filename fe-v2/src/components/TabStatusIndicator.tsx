import { Box, Typography } from "@mui/material";
import React from "react";

interface TabStatusIndicatorProps {
  total: number;
  success: number;
  rate: number;
  light: string;
  processingTime: number;
}
const TabStatusIndicator: React.FC<TabStatusIndicatorProps> = ({
  total,
  success,
  rate,
  light,
  processingTime,
}) => {
  return (
    <Box
      sx={{
        position: "absolute",
        top: -80,
        right: 0,
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#1b1f23",
        p: 2,
        borderRadius: 2,
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <Box
          sx={{
            width: 12,
            height: 12,
            borderRadius: "50%",
            backgroundColor: light,
            boxShadow: `0 0 8px ${light}`,
          }}
        />
        <Typography variant="body2" sx={{ color: "#e6edf3", fontSize: 13 }}>
          Successful Prompts: {success} / {total} ({rate}%)
        </Typography>
      </Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "flex-end",
          width: "100&",
        }}
      >
        <Typography variant="body2" sx={{ color: "#e6edf3", fontSize: 13 }}>
          Total Query Time: <strong>{processingTime}s</strong>
        </Typography>
      </Box>
    </Box>
  );
};

export default TabStatusIndicator;
