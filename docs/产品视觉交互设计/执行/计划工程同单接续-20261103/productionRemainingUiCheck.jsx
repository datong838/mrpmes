import React from 'react';
import {createRoot} from 'react-dom/client';
import {WorkspaceSessionProvider} from '../../交互原型/src/shared/WorkspaceSession.jsx';
import {DesignReviewProvider} from '../../交互原型/src/shared/DesignReviewTools.jsx';
import ProductionSourcesWorkspace from '../../交互原型/src/domains/productionSources/ProductionSourcesWorkspace.jsx';
import '../../交互原型/src/styles.css';
import './productionRemainingTest.css';
createRoot(document.getElementById('root')).render(<DesignReviewProvider><WorkspaceSessionProvider><ProductionSourcesWorkspace/></WorkspaceSessionProvider></DesignReviewProvider>);
