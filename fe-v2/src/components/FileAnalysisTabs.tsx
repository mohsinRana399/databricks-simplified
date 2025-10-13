import * as React from "react";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { Button } from "@mui/material";
import ExplanationModal from "./ExplanationModal";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import CircularProgress from "@mui/material/CircularProgress";
import type { FileProcessStatus } from "../redux/slices/fileSlice";
import TabStatusIndicator from "./TabStatusIndicator";
import moment from "moment";
interface AiResponse {
  prompt: string;
  answer: string;
  explanation?: string;
  title?: string;
  success?: boolean;
  error?: string | null;
}

interface FileAnalysisTabsProps {
  files: FileProcessStatus[];
  processed?: boolean;
}

export default function FileAnalysisTabs({
  files,
  processed,
}: FileAnalysisTabsProps) {
  const [value, setValue] = React.useState(0);
  const [open, setOpen] = React.useState(false);
  const [selectedExplanation, setSelectedExplanation] = React.useState<
    string | null
  >(null);

  const handleOpen = (explanation: string | undefined) => {
    setSelectedExplanation(explanation || "No explanation available");
    setOpen(true);
  };

  const handleClose = () => setOpen(false);

  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  const getSuccessStats = (responses: AiResponse[]) => {
    const total = responses.length;
    const success = responses.filter(
      (r) => r.success && r.answer && r.answer !== "Not found in document"
    ).length;
    const rate = Math.round((success / total) * 100);
    return { total, success, rate };
  };

  const getLightColor = (rate: number) => {
    if (rate >= 90) return "#238636"; // green
    if (rate >= 70) return "#f1e05a"; // yellow
    return "#da3633"; // red
  };

  return (
    <>
      <Box
        sx={{
          flexGrow: 1,
          bgcolor: "#1b1f23",
          display: "flex",
          color: "#e6edf3",
          position: "relative",
          borderRadius: 2,
          p: 1,
        }}
      >
        <Tabs
          orientation="vertical"
          variant="scrollable"
          value={value}
          onChange={handleChange}
          sx={{
            borderRight: "1px solid #30363d",
            minWidth: 240,
            background: "#161b22",
            color: "#e6edf3",
            "& .Mui-selected": {
              color: "#58a6ff !important",
            },
            "& .MuiTab-root": {
              textTransform: "none",
              fontWeight: 500,
            },
          }}
        >
          {files.map((f, idx) => {
            let icon = null;

            if (f.status === "pending" || f.status === "processing") {
              icon = (
                <CircularProgress
                  size={14}
                  sx={{
                    color: "#58a6ff",
                    ml: 1,
                  }}
                />
              );
            } else if (f.status === "done") {
              icon = (
                <CheckCircleIcon
                  sx={{
                    color: "#238636",
                    fontSize: 16,
                    ml: 1,
                  }}
                />
              );
            } else if (f.status === "error") {
              icon = (
                <ErrorIcon
                  sx={{
                    color: "#da3633",
                    fontSize: 16,
                    ml: 1,
                  }}
                />
              );
            }

            return (
              <Tab
                key={idx}
                label={
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      textAlign: "left",
                      flex: 1,
                      width: "100%",
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        textOverflow: "ellipsis",
                        overflow: "hidden",
                        whiteSpace: "nowrap",
                        maxWidth: 150,
                        display: "flex",
                        flex: 1,
                        textAlign: "left",
                      }}
                    >
                      {f.file.name || f?.name}
                    </Typography>
                    {icon}
                  </Box>
                }
                sx={{
                  color: "inherit",
                  transition: "all 0.3s ease",
                  "&:hover": { color: "#90bef3ff" },
                  "&:focus": { outline: "none" },
                  px: 2,
                }}
              />
            );
          })}
        </Tabs>

        {/* File Content */}
        {files.map((f, idx) => {
          const responses = f.analysis?.responses ?? [];
          const { total, success, rate } = getSuccessStats(responses);
          const light = getLightColor(rate);

          return (
            <div
              key={idx}
              role="tabpanel"
              hidden={value !== idx}
              id={`vertical-tabpanel-${idx}`}
              aria-labelledby={`vertical-tab-${idx}`}
              style={{
                flex: 1,
                padding: "0px 16px",
                color: "#e6edf3",
                borderRadius: "8px",
                background: "#1b1f23",
              }}
            >
              {value === idx && (
                <Box sx={{ p: 0 }}>
                  {/* Success Indicator */}
                  {f?.status !== "pending" && f?.status !== "processing" && (
                    <TabStatusIndicator
                      total={total}
                      success={success}
                      rate={rate}
                      light={light}
                      processingTime={f?.analysis?.total_processing_time || 0}
                    />
                  )}

                  {/* Prompts Table */}
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "1fr 3fr 1fr 1fr",
                      gap: 2,
                      backgroundColor: "#0d1117",
                      borderRadius: 2,
                      p: 2,
                      border: "1px solid #30363d",
                    }}
                  >
                    {/* Header Row */}
                    <Box
                      sx={{
                        display: "contents",
                        fontWeight: 600,
                        borderBottom: "1px solid #30363d",
                        pb: 1,
                        mb: 1,
                        color: "#8b949e",
                      }}
                    >
                      <Typography>Title</Typography>
                      <Typography>Answer</Typography>
                      <Typography>Explanation</Typography>
                      <Typography>Time</Typography>
                    </Box>

                    {/* Data Rows */}
                    {responses.map((r, i) => (
                      <Box sx={{ display: "contents" }} key={i}>
                        <Typography
                          sx={{
                            whiteSpace: "pre-wrap",
                            background: "#161b22",
                            borderRadius: 1,
                            p: 1,
                            border: "1px solid #30363d",
                            color: "#c9d1d9",
                          }}
                        >
                          {r.title}
                        </Typography>

                        <Typography
                          sx={{
                            whiteSpace: "pre-wrap",
                            background: "#161b22",
                            borderRadius: 1,
                            p: 1,
                            border: "1px solid #30363d",
                            color: "#c9d1d9",
                          }}
                        >
                          {r.answer}
                        </Typography>

                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          <Button
                            variant="outlined"
                            size="small"
                            onClick={() => handleOpen(r.explanation)}
                            sx={{
                              color: "#58a6ff",
                              borderColor: "#58a6ff",
                              "&:hover": {
                                borderColor: "#90bef3",
                                backgroundColor: "rgba(88,166,255,0.1)",
                              },
                            }}
                          >
                            Show
                          </Button>
                        </Box>
                        <Typography
                          sx={{
                            whiteSpace: "pre-wrap",
                            background: "#161b22",
                            borderRadius: 1,
                            p: 1,
                            border: "1px solid #30363d",
                            color: "#c9d1d9",
                          }}
                        >
                          {r?.timing?.total_time}s
                        </Typography>
                      </Box>
                    ))}
                  </Box>

                  {/* Merged Summary */}
                  <Box sx={{ mt: 3 }}>
                    <Typography variant="subtitle1" sx={{ mb: 1 }}>
                      <strong>Merged Summary</strong>
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        backgroundColor: "#161b22",
                        borderRadius: 2,
                        p: 2,
                        fontFamily: "monospace",
                        border: "1px solid #30363d",
                        color: "#c9d1d9",
                      }}
                    >
                      {f.analysis?.merged_summary || "—"}
                    </Typography>
                  </Box>
                  {processed && (
                    <Box sx={{ mt: 3 }}>
                      <Typography variant="subtitle1" sx={{ mb: 1 }}>
                        <strong>Processed on</strong>
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          backgroundColor: "#161b22",
                          borderRadius: 2,
                          p: 2,
                          fontFamily: "monospace",
                          border: "1px solid #30363d",
                          color: "#c9d1d9",
                        }}
                      >
                        {moment(f.timestamp).format("MMMM Do YYYY, h:mm a") ||
                          "—"}
                      </Typography>
                    </Box>
                  )}
                </Box>
              )}
            </div>
          );
        })}
      </Box>
      <ExplanationModal
        open={open}
        handleClose={handleClose}
        selectedExplanation={selectedExplanation}
      />
    </>
  );
}
