import React from 'react';
import { useWorkspaceReader } from '../shared/WorkspaceSession';
import PayrollSettlementExtendedWorkspace from '../domains/payrollSettlement/PayrollSettlementExtendedWorkspace';
export default function PayrollPublicationAdapter() {
 const getWage = useWorkspaceReader('hr02-payroll-native.1');
 const getPublication = useWorkspaceReader('hr03-publication-native.1');
 const getClearing = useWorkspaceReader('hr03-reconciliation-extended-native.1');
 const getLegacyClearing = useWorkspaceReader('hr03-reconciliation-native.2');
 return <PayrollSettlementExtendedWorkspace getWage={getWage} getPublication={getPublication} getClearing={getClearing} getLegacyClearing={getLegacyClearing}/>;
}
