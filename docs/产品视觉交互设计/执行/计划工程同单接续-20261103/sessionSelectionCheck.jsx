import React from 'react';
import {createRoot} from 'react-dom/client';
import Selection from './PlanningSessionSourceSelection.candidate.jsx';
import '../../交互原型/src/styles.css';

// Deliberately invalid handles exercise the empty and forged-entry boundaries only.
const engineeringEntries=[{grant:{purpose:'quality_standard'},reader:{}},{grant:{purpose:'planning_basis'},reader:{}}];
const orderEntries=[{handle:{}}];
createRoot(document.getElementById('root')).render(<main className="workspace" style={{maxWidth:900,margin:'32px auto',padding:'0 20px'}}><h1>会话来源选择核查</h1><p>仅用无效句柄检查拒绝与空态，不生成业务原件。</p><Selection engineeringEntries={engineeringEntries} orderEntries={orderEntries}/></main>);
