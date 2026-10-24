import React,{lazy,Suspense} from 'react';
const Journey=lazy(()=>import('./SourceCaptureJourneyReview').then(m=>({default:m.SourceCaptureJourneyReview})));
export function SourceCaptureJourneyHost(props){return <Suspense fallback={<p>正在装载来源收件与正式业务的交接图……</p>}><Journey {...props}/></Suspense>}
