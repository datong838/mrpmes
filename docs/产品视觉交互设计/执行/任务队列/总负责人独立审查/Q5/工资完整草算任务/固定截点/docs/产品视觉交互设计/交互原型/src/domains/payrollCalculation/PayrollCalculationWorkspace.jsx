import React,{useState} from 'react';
import PayrollCasePanel from './PayrollCasePanel';
import LegacyPayrollCalculationWorkspace from './LegacyPayrollCalculationWorkspace';
export default function PayrollCalculationWorkspace(){const [legacyAllowed,setLegacyAllowed]=useState(true);return <><PayrollCasePanel onScopeChange={setLegacyAllowed}/>{legacyAllowed&&<details className="payroll-native-legacy"><summary>早期工资与提成代表稿及未完范围</summary><p>旧别名与净口径仅保留历史设计追溯，完整原包以当前任务原B/R及来源为准。</p><LegacyPayrollCalculationWorkspace/></details>}</>;}
