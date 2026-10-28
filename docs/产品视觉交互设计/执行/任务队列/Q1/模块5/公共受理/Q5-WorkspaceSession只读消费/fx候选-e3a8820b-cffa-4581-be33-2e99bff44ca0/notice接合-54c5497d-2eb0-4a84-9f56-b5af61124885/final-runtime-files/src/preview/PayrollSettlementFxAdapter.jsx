import React from 'react';
import { useWorkspaceReader } from '../shared/WorkspaceSession';
import PayrollSettlementFxWorkspace from '../domains/payrollSettlement/PayrollSettlementFxGuidedWorkspace';
export default function PayrollSettlementFxAdapter() {
 const getWage = useWorkspaceReader('hr02-payroll-native.1');
 const getPublication = useWorkspaceReader('hr03-publication-native.1');
 const getClearing = useWorkspaceReader('hr03-reconciliation-extended-native.1');
 const getLegacyClearing = useWorkspaceReader('hr03-reconciliation-native.2');
 const getFxClearing = useWorkspaceReader('hr03-reconciliation-fx-native.1');
 return <PayrollSettlementFxWorkspace getWage={getWage} getPublication={getPublication} getClearing={getClearing} getLegacyClearing={getLegacyClearing} getFxClearing={getFxClearing}/>;
}
