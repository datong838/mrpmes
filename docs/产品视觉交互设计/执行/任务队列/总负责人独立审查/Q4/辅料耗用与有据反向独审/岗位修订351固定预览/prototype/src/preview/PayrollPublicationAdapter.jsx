import React from 'react';
import { useWorkspaceReader } from '../shared/WorkspaceSession.jsx';
import PublicationCasePanel from '../domains/payrollSettlement/PublicationCasePanel.jsx';
export default function PayrollPublicationAdapter() {
  const getParent = useWorkspaceReader('hr02-payroll-native.1');
  return <PublicationCasePanel getParent={getParent} />;
}
