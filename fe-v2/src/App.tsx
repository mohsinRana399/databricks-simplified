import { useEffect, useState } from "react";
import "./App.css";
import {
  databricksSetup,
  uploadAndAnalyzePdf,
} from "./services/databricksService";
import AnalysisTabs from "./components/AnalysisTabs";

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
  useEffect(() => {
    if (!loading && databricksConnected) {
      const mockAnalysis = {
        responses: [
          {
            prompt: "What is the total revenue mentioned in the PDF?",
            answer: "$1.2 million",
            explanation:
              "The model extracted the value from the section labeled 'Financial Summary'.",
            success: true,
            error: null,
          },
          {
            prompt: "Who is the policyholder in this document?",
            answer: "John Doe",
            explanation:
              "The name was detected near the 'Policyholder Information' heading.",
            success: true,
            error: null,
          },
          {
            prompt: "When does the policy expire?",
            answer: "31 December 2025",
            explanation:
              "Extracted from the 'Policy Duration' table at the end of the document.",
            success: true,
            error: null,
          },
        ],
        merged_summary:
          "The document outlines a policy held by John Doe with a total revenue of $1.2 million. The policy remains active until December 2025.",
      };

      const mockFileQueue = [
        {
          file: {
            name: "Sample-Insurance-Policy.pdf",
            size: 23456,
            type: "application/pdf",
          },
          status: "done" as const,
          analysis: mockAnalysis,
        },
        {
          file: {
            name: "Financial-Report-Q1.pdf",
            size: 54321,
            type: "application/pdf",
          },
          status: "done" as const,
          analysis: mockAnalysis,
        },
      ];

      setFileQueue(mockFileQueue);
    }
  }, [loading, databricksConnected]);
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
              <AnalysisTabs responses={f.analysis.responses} />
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
