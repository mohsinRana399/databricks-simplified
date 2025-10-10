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
        background: "#121212",
        color: "#fff",
        borderRadius: "8px",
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
  }[];
}

export default function AnalysisTabs({ responses }: AnalysisTabsProps) {
  const [value, setValue] = React.useState(0);

  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  return (
    <Box
      sx={{
        flexGrow: 1,
        bgcolor: "background.paper",
        display: "flex",
        height: 400,
      }}
    >
      <Tabs
        orientation="vertical"
        variant="scrollable"
        value={value}
        onChange={handleChange}
        sx={{
          borderRight: 1,
          borderColor: "divider",
          minWidth: 180,
          background: "#1e1e1e",
          color: "#fff",
        }}
      >
        {responses.map((_res, idx) => (
          <Tab
            key={idx}
            label={`Prompt ${idx + 1}`}
            sx={{ color: "inherit", textTransform: "none" }}
          />
        ))}
      </Tabs>

      {responses.map((res, idx) => (
        <TabPanel key={idx} value={value} index={idx}>
          <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
            {res.prompt}
          </Typography>

          <Typography variant="body1" gutterBottom>
            <strong>Answer:</strong>
          </Typography>
          <Typography
            variant="body2"
            sx={{
              whiteSpace: "pre-wrap",
              background: "#2a2a2a",
              padding: "8px",
              borderRadius: "4px",
            }}
          >
            {res.answer}
          </Typography>

          {res.explanation && (
            <>
              <Typography variant="body1" mt={2}>
                <strong>Explanation:</strong>
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  whiteSpace: "pre-wrap",
                  background: "#2a2a2a",
                  padding: "8px",
                  borderRadius: "4px",
                }}
              >
                {res.explanation}
              </Typography>
            </>
          )}
        </TabPanel>
      ))}
    </Box>
  );
}
