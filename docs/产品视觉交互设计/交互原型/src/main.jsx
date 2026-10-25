import React from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.jsx";
import { WorkspaceSessionProvider } from "./shared/WorkspaceSession.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <WorkspaceSessionProvider><App /></WorkspaceSessionProvider>
  </React.StrictMode>,
);
