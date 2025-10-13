import { Box, Grid } from "@mui/material";
import React from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import FileAnalysisTabs from "../components/fileAnalysis/FileAnalysisTabs";

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface ProcessedFilesProps {}
const ProcessedFiles: React.FC<ProcessedFilesProps> = () => {
  const { processedFiles } = useSelector((state: RootState) => state.file);
  return (
    <Box
      sx={{
        display: "flex",
        flex: 1,
        alignItems: "center",
        justifyContent: "c",
      }}
    >
      {processedFiles?.length > 0 && (
        <Grid
          container
          spacing={3}
          justifyContent="center"
          sx={{ width: "100%", mt: 3 }}
        >
          <FileAnalysisTabs files={processedFiles} processed />
        </Grid>
      )}
    </Box>
  );
};

export default ProcessedFiles;
