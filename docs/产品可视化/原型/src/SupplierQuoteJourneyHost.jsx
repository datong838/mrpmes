import React,{lazy,Suspense} from 'react';
const Journey=lazy(()=>import('./SupplierQuoteJourneyReview').then(m=>({default:m.SupplierQuoteJourneyReview})));
export function SupplierQuoteJourneyHost(props){return <Suspense fallback={<p>正在装载来价修订与许可双轨图……</p>}><Journey {...props}/></Suspense>}
