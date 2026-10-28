import React from 'react';
import {createRoot} from 'react-dom/client';
import {WorkspaceSessionProvider} from './shared/WorkspaceSession.jsx';
import SubcontractingWorkspace from './domains/subcontracting/SubcontractingWorkspace.jsx';
import './styles.css';
// Isolated review mount only; all domain components/owner initialization remain original.
createRoot(document.getElementById('root')).render(
  <React.StrictMode><WorkspaceSessionProvider><main style={{padding:24}}><SubcontractingWorkspace/></main></WorkspaceSessionProvider></React.StrictMode>
);
