import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
export interface AiAnalysisResponse {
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

export interface UploadedFile {
  name: string;
  size: number;
  type: string;
  lastModified: number;
}

export interface FileProcessStatus {
  file: UploadedFile;
  status: "pending" | "processing" | "done" | "error";
  analysis?: AiAnalysisResponse | null;
  timestamp?: string;
  name?: string;
}

interface FileState {
  processedFiles: FileProcessStatus[];
  fileQueue: FileProcessStatus[];
}

const initialState: FileState = {
  processedFiles: [],
  fileQueue: [],
};

const fileSlice = createSlice({
  name: "file",
  initialState,
  reducers: {
    setProcessedFiles: (state, action: PayloadAction<FileProcessStatus[]>) => {
      state.processedFiles = action.payload;
    },
    setFileQueue: (state, action: PayloadAction<FileProcessStatus[]>) => {
      state.fileQueue = action.payload;
    },
    updateFileStatus: (
      state,
      action: PayloadAction<{
        index: number;
        status: FileProcessStatus["status"];
        analysis?: AiAnalysisResponse | null;
      }>
    ) => {
      const { index, status, analysis } = action.payload;
      if (state.fileQueue[index]) {
        state.fileQueue[index].status = status;
        if (analysis) state.fileQueue[index].analysis = analysis;
      }
    },
    clearFiles: (state) => {
      state.fileQueue = [];
    },
  },
});

export const { setProcessedFiles, setFileQueue, updateFileStatus, clearFiles } =
  fileSlice.actions;
export default fileSlice.reducer;
