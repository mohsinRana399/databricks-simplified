import { useEffect, useState } from "react";
import "./App.css";
import {
  databricksSetup,
  uploadAndAnalyzePdf,
} from "./services/databricksService";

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
      }
    }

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
    <div className="app-container">
      {loading ? (
        <div className="status">Loading...</div>
      ) : (
        <div className="status">
          <span
            className={`led ${databricksConnected ? "led-green" : "led-red"}`}
          ></span>
          {databricksConnected ? "Connected" : "Disconnected"}
          {!databricksConnected && (
            <button className="retry-btn" onClick={initializeApp}>
              Retry Connection
            </button>
          )}
        </div>
      )}
      <div className="upload-box">
        <span>
          {currentFileIndex !== null
            ? `Processing file ${currentFileIndex + 1} of ${fileQueue.length}`
            : "Upload one or more PDFs"}
        </span>
        <input
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
          multiple
          disabled={loading || !databricksConnected}
        />
      </div>
      <div className="file-status-list">
        {fileQueue.map((f, i) => (
          <div key={i} className="file-status-item">
            <span className="file-name">{f.file.name}</span>
            <span
              className={`status-badge ${
                f.status === "done"
                  ? "done"
                  : f.status === "processing"
                  ? "processing"
                  : f.status === "error"
                  ? "error"
                  : "pending"
              }`}
            >
              {f.status}
            </span>
          </div>
        ))}
      </div>
      {fileQueue.map(
        (f, i) =>
          f.analysis && (
            <div key={i} className="analysis-results">
              <h3>Results for {f.file.name}</h3>
              <div className="individual-responses">
                {f.analysis.responses.map((res, idx) => (
                  <div key={idx} className="response-card">
                    <h4>Prompt {idx + 1}</h4>
                    <p>
                      <strong>Prompt:</strong> {res.prompt}
                    </p>
                    <p>
                      <strong>Answer:</strong>
                    </p>
                    <div className="answer-box">{res.answer}</div>
                  </div>
                ))}
              </div>
              <div className="merged-response">
                <h4>Merged Summary</h4>
                <div className="answer-box">{f.analysis.merged_summary}</div>
              </div>
            </div>
          )
      )}
    </div>
  );
}

export default App;
