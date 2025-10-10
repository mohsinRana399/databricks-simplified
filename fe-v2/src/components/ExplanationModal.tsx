import { Box, Button, Modal, Typography } from "@mui/material";
import React from "react";

interface ExplanationModalProps {
  open: boolean;
  selectedExplanation: string | null;
  handleClose: () => void;
}
const ExplanationModal: React.FC<ExplanationModalProps> = ({
  selectedExplanation,
  handleClose,
  open,
}) => {
  return (
    <>
      <Modal
        open={open}
        onClose={handleClose}
        sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}
      >
        <Box
          sx={{
            backgroundColor: "#161b22",
            borderRadius: 2,
            p: 3,
            width: "80%",
            maxWidth: 600,
            border: "1px solid #30363d",
            boxShadow: "0 0 10px rgba(0,0,0,0.5)",
          }}
        >
          <Typography variant="h6" sx={{ mb: 2, color: "#e6edf3" }}>
            Explanation
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: "#c9d1d9", whiteSpace: "pre-wrap" }}
          >
            {selectedExplanation}
          </Typography>
          <Box sx={{ textAlign: "right", mt: 2 }}>
            <Button
              variant="outlined"
              onClick={handleClose}
              sx={{
                color: "#58a6ff",
                borderColor: "#58a6ff",
                "&:hover": {
                  borderColor: "#90bef3",
                  backgroundColor: "rgba(88,166,255,0.1)",
                },
              }}
            >
              Close
            </Button>
          </Box>
        </Box>
      </Modal>
    </>
  );
};

export default ExplanationModal;
