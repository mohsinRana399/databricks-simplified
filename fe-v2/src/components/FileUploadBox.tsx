import React from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  CircularProgress,
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import HourglassBottomIcon from "@mui/icons-material/HourglassBottom";

interface FileUploadBoxProps {
  loading: boolean;
  processing: boolean;
  currentFileIndex: number | null;
  totalFiles?: number;
  databricksConnected?: boolean;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
}

const FileUploadBox: React.FC<FileUploadBoxProps> = ({
  loading,
  currentFileIndex,
  totalFiles,
  databricksConnected,
  handleFileChange,
  processing,
}) => {
  const isProcessing = currentFileIndex !== null || processing;
  const isDisabled = loading || !databricksConnected || processing;

  return (
    <Card
      sx={{
        width: "100%",
        maxWidth: 600,
        background:
          "linear-gradient(145deg, rgba(30,30,30,0.95) 0%, rgba(45,45,45,0.95) 100%)",
        boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
        borderRadius: 4,
        backdropFilter: "blur(6px)",
        border: "1px solid rgba(255,255,255,0.1)",
      }}
    >
      <CardContent
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 3,
          py: 5,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            mb: 1,
          }}
        >
          {loading ? (
            <CircularProgress size={22} sx={{ color: "#90caf9" }} />
          ) : databricksConnected ? (
            <CheckCircleIcon sx={{ color: "#4caf50" }} />
          ) : (
            <HourglassBottomIcon sx={{ color: "#f44336" }} />
          )}
          <Typography
            variant="body1"
            sx={{ opacity: 0.85, color: "#e0e0e0", fontWeight: 500 }}
          >
            {loading
              ? "Waiting for connection..."
              : databricksConnected
              ? "Ready to Upload"
              : "Not Connected"}
          </Typography>
        </Box>

        <Box
          sx={{
            width: "100%",
            border: "2px dashed rgba(255,255,255,0.2)",
            borderRadius: 3,
            py: 5,
            px: 2,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 2,
            transition: "all 0.3s ease",
            "&:hover": {
              borderColor: databricksConnected
                ? "rgba(144,202,249,0.6)"
                : "rgba(255,255,255,0.2)",
              transform: databricksConnected ? "scale(1.02)" : "none",
            },
          }}
        >
          <CloudUploadIcon sx={{ fontSize: 48, color: "#90caf9" }} />
          <Typography variant="body1" sx={{ opacity: 0.9 }}>
            {isProcessing
              ? `Processing file ${currentFileIndex! + 1} of ${totalFiles ?? 0}`
              : "Upload"}
          </Typography>

          <Button
            variant="contained"
            component="label"
            disabled={isDisabled}
            sx={{
              mt: 1,
              textTransform: "none",
              fontWeight: 600,
              borderRadius: 2,
              backgroundColor: "#1976d2",
              "&:hover": {
                backgroundColor: "#2196f3",
              },
            }}
          >
            Select PDF Files
            <input
              type="file"
              accept=".pdf"
              multiple
              hidden
              onChange={handleFileChange}
            />
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default FileUploadBox;
