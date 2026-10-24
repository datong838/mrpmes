import React from 'react';
import {directBranchTrialPlan} from './direct-branch-trial';
import {BranchTrialReviewPanel} from './BranchTrialReviewPanel';
export function DirectBranchTrialReview(props){const plan=directBranchTrialPlan(props);return plan?<BranchTrialReviewPanel {...props} plan={plan}/>:null;}
