import { useEffect, useState } from "react";
import "./App.css";
import {
  databricksSetup,
  uploadAndAnalyzePdf,
} from "./services/databricksService";
import { Box } from "@mui/material";
import Grid from "@mui/material/Grid";
import ConnectionStatus from "./components/ConnectionStatus";
import FileUploadBox from "./components/FileUploadBox";
import FileAnalysisTabs from "./components/FileAnalysisTabs";
interface UploadedFile {
  lastModified?: number;
  lastModifiedDate?: Date;
  name?: string;
  size?: number;
  type?: string;
  webkitRelativePath?: string;
}
interface AiAnalysisResponse {
  responses: {
    prompt: string;
    answer: string;
    success: boolean;
    error: string | null;
    explanation?: string;
    title: string;
  }[];
  merged_summary: string;
}
export interface FileProcessStatus {
  file: UploadedFile;
  status: "pending" | "processing" | "done" | "error";
  analysis?: AiAnalysisResponse | null;
}
function App() {
  const [loading, setLoading] = useState<boolean>(true);
  const [processingFile, setProcessingFile] = useState<boolean>(false);
  const [databricksConnected, setDatabricksConnected] =
    useState<boolean>(false);

  const [fileQueue, setFileQueue] = useState<FileProcessStatus[] | []>([]);
  const [currentFileIndex, setCurrentFileIndex] = useState<number | null>(null);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      setLoading(true);

      console.log("Attempting auto-connection to Databricks...");
      const connectResult = await databricksSetup();
      console.log({ connectResult });

      if (connectResult?.success) {
        console.log("Auto-connection successful");
        setDatabricksConnected(true);
      }

      setLoading(false);
    } catch (error) {
      console.error("Failed to initialize app:", error);
      setDatabricksConnected(false);
      setLoading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const validFiles = files.filter(
      (file) => file.type.includes("pdf") && file.size <= 50 * 1024 * 1024
    );

    const queue = validFiles.map((file) => ({
      file,
      status: "pending" as const,
    }));

    setFileQueue(queue);
    processFilesSequentially(queue);
  };
  const processFilesSequentially = async (queue: FileProcessStatus[]) => {
    setProcessingFile(true);
    for (let i = 0; i < queue.length; i++) {
      setCurrentFileIndex(i);
      updateFileStatus(i, "processing");

      try {
        const result = await uploadAndAnalyzePdf(queue[i].file, true);
        if (result?.success) {
          updateFileStatus(i, "done", result.analysis);
        } else {
          updateFileStatus(i, "error");
        }
      } catch (err) {
        console.log({ err });
        updateFileStatus(i, "error");
        setProcessingFile(false);
      }
    }
    setProcessingFile(false);

    setCurrentFileIndex(null);
  };
  const updateFileStatus = (
    index: number,
    status: FileProcessStatus["status"],
    analysis?: AiAnalysisResponse | null
  ) => {
    setFileQueue((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, status, analysis } : item
      )
    );
  };
  return (
    <Box
      sx={{
        backgroundColor: "#1b1f23",
        minHeight: "100vh",
        color: "white",
        p: 4,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 3,
        flex: 1,
      }}
    >
      {/* Connection Status */}
      <ConnectionStatus
        loading={loading}
        databricksConnected={databricksConnected}
        initializeApp={initializeApp}
      />

      {/* Upload Box */}
      <FileUploadBox
        loading={loading}
        processing={processingFile}
        databricksConnected={databricksConnected}
        handleFileChange={handleFileChange}
        totalFiles={fileQueue.length}
        currentFileIndex={currentFileIndex}
      />

      {/* File Results */}
      {fileQueue?.length > 0 && (
        <Grid
          container
          spacing={3}
          justifyContent="center"
          sx={{ width: "100%", mt: 3 }}
        >
          <FileAnalysisTabs files={fileQueue} />
        </Grid>
      )}
    </Box>
  );
}

export default App;
