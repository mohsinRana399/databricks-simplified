import { AppBar, Toolbar, Button, Box } from "@mui/material";
import { Link, useLocation } from "react-router-dom";
import ConnectionStatus from "./ConnectionStatus";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../redux/store";
import { setDatabricksConnected, setLoading } from "../redux/slices/fileSlice";
import { databricksSetup } from "../services/databricksService";
const navItems = [
  { label: "Home", path: "/" },
  { label: "Processed Files", path: "/processed" },
];
export default function Navbar() {
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();

  const { loading, databricksConnected } = useSelector(
    (state: RootState) => state.file
  );

  const initializeApp = async () => {
    try {
      dispatch(setLoading(true));

      console.log("Attempting auto-connection to Databricks...");
      const connectResult = await databricksSetup();
      console.log({ connectResult });

      if (connectResult?.success) {
        console.log("Auto-connection successful");
        dispatch(setDatabricksConnected(true));
      }

      dispatch(setLoading(false));
    } catch (error) {
      console.error("Failed to initialize app:", error);
      dispatch(setDatabricksConnected(false));

      dispatch(setLoading(false));
    }
  };
  return (
    <AppBar position="static" sx={{ backgroundColor: "#1e1e1e" }}>
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        <ConnectionStatus
          loading={loading}
          databricksConnected={databricksConnected}
          initializeApp={initializeApp}
        />

        <Box>
          {navItems.map((item) => (
            <Button
              key={item.path}
              component={Link}
              to={item.path}
              color="inherit"
              sx={{
                mx: 1,
                borderBottom:
                  location.pathname === item.path
                    ? "2px solid #90caf9"
                    : "2px solid transparent",
                borderRadius: 0,
                textTransform: "none",
                ":hover": {
                  color: "#458ef2",
                },
              }}
            >
              {item.label}
            </Button>
          ))}
        </Box>
      </Toolbar>
    </AppBar>
  );
}
