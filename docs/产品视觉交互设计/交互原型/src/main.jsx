import "./polyfills/crypto-random-uuid.js";
import React from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.jsx";
import { WorkspaceSessionProvider } from "./shared/WorkspaceSession.jsx";
import "./styles.css";
import { TaskJourneyProvider } from "./shared/TaskJourney.jsx";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <WorkspaceSessionProvider><TaskJourneyProvider><App /></TaskJourneyProvider></WorkspaceSessionProvider>
  </React.StrictMode>,
);
