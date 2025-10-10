import { useEffect, useState } from "react";
import "./App.css";
import {
  databricksSetup,
  uploadAndAnalyzePdf,
} from "./services/databricksService";
import AnalysisTabs from "./components/AnalysisTabs";
import {
  Card,
  CardContent,
  CardHeader,
  Typography,
  Divider,
  Box,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import ConnectionStatus from "./components/ConnectionStatus";
import FileUploadBox from "./components/FileUploadBox";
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
  }[];
  merged_summary: string;
}
interface FileProcessStatus {
  file: UploadedFile;
  status: "pending" | "processing" | "done" | "error";
  analysis?: AiAnalysisResponse | null;
}
function App() {
  const [loading, setLoading] = useState<boolean>(true);
  const [processingFile, setProcessingFile] = useState<boolean>(false);
  const [databricksConnected, setDatabricksConnected] =
    useState<boolean>(false);

  const [fileQueue, setFileQueue] = useState<FileProcessStatus[]>([]);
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
      <Grid
        container
        spacing={3}
        justifyContent="center"
        sx={{ width: "100%", mt: 3 }}
      >
        {fileQueue.map(
          (f, i) =>
            f.analysis && (
              // eslint-disable-next-line @typescript-eslint/ban-ts-comment
              // @ts-expect-error
              <Grid item xs={12} md={6} key={i}>
                <Card
                  sx={{
                    backgroundColor: "#1f1f1f",
                    borderRadius: 3,
                    boxShadow: 4,
                    height: "100%",
                  }}
                >
                  <CardHeader
                    title={`Results for ${f.file.name}`}
                    sx={{
                      color: "#90caf9",
                      borderBottom: "1px solid #333",
                    }}
                  />
                  <CardContent>
                    <AnalysisTabs responses={f.analysis.responses} />
                    <Divider sx={{ my: 2, borderColor: "#333" }} />
                    <Typography variant="subtitle1" sx={{ mb: 1 }}>
                      Merged Summary
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        backgroundColor: "#2a2a2a",
                        borderRadius: 2,
                        p: 2,
                        fontFamily: "monospace",
                      }}
                    >
                      {f.analysis.merged_summary}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            )
        )}
      </Grid>
    </Box>
  );
}

export default App;
