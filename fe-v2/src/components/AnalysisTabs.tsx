import * as React from "react";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`vertical-tabpanel-${index}`}
      aria-labelledby={`vertical-tab-${index}`}
      {...other}
      style={{
        flex: 1,
        padding: "16px",
        color: "#e6edf3",
        borderRadius: "8px",
        background: "#1b1f23",
      }}
    >
      {value === index && <Box>{children}</Box>}
    </div>
  );
}

interface AnalysisTabsProps {
  responses: {
    prompt: string;
    answer: string;
    explanation?: string;
    title?: string;
    success?: boolean;
    error?: string | null;
  }[];
}

export default function AnalysisTabs({ responses }: AnalysisTabsProps) {
  const [value, setValue] = React.useState(0);

  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };
  const totalCount = responses.length;
  const successCount = responses.filter(
    (r) => r.success && r.answer && r.answer !== "Not found in document"
  ).length;
  const successRate = Math.round((successCount / totalCount) * 100);
  console.log({ responses });

  // Determine light color
  const getLightColor = () => {
    if (successRate >= 90) return "#238636"; // green
    if (successRate >= 70) return "#f1e05a"; // yellow
    return "#da3633"; // red
  };
  return (
    <Box
      sx={{
        flexGrow: 1,
        bgcolor: "#1b1f23",
        display: "flex",
        height: 400,
        color: "#e6edf3",
        position: "relative",
      }}
    >
      <Box
        sx={{
          position: "absolute",
          top: 10,
          right: 20,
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
            backgroundColor: getLightColor(),
            boxShadow: `0 0 8px ${getLightColor()}`,
          }}
        />
        <Typography variant="body2" sx={{ color: "#e6edf3", fontSize: 13 }}>
          Successful Prompts: {successCount} / {totalCount} ({successRate}%)
        </Typography>
      </Box>
      <Tabs
        orientation="vertical"
        variant="scrollable"
        value={value}
        onChange={handleChange}
        sx={{
          borderRight: "1px solid #30363d",
          minWidth: 180,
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
        {responses.map((_res, idx) => (
          <Tab
            key={idx}
            label={`Prompt ${idx + 1}`}
            sx={{
              color: "inherit",
              "&:hover": { color: "#58a6ff" },
            }}
          />
        ))}
      </Tabs>
      {responses.map((res, idx) => (
        <TabPanel key={idx} value={value} index={idx}>
          <Typography variant="subtitle1" gutterBottom>
            <strong>Prompt: </strong>
            {res.prompt}
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 2,
              backgroundColor: "#0d1117",
              borderRadius: 2,
              p: 2,
              border: "1px solid #30363d",
            }}
          >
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
            </Box>

            {/* Table Row */}
            <Box sx={{ display: "contents" }}>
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
                {res.title}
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
                {res.answer}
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
                {res.explanation || "-"}
              </Typography>
            </Box>
          </Box>
        </TabPanel>
      ))}
    </Box>
  );
}
