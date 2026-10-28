import React from 'react';
import { useWorkspaceReader } from '../shared/WorkspaceSession';
import PayrollCalculationPresentationWorkspace from '../domains/payrollCalculation/PayrollCalculationPresentationWorkspace';
export default function PayrollCalculationPresentationAdapter() {
 const getWage = useWorkspaceReader('hr02-payroll-native.1');
 const getCommission = useWorkspaceReader('hr02-commission-native.1');
 return <PayrollCalculationPresentationWorkspace getWage={getWage} getCommission={getCommission}/>;
}
