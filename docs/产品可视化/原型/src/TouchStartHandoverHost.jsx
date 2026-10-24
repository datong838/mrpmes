import React from 'react';
import {TouchStartHandoverReview} from './TouchStartHandoverReview';
export default function TouchStartHandoverHost({pageId,client,actions,product,model,source}){
 if(pageId!=='SHOP-01'||client!=='touch'||!Array.isArray(actions)||!actions.some(a=>a?.unit==='UNIT515-e5ae2e9df21b031514d8d730'&&a.av==='AV458-466ccbcacbfbfad6022f'&&a.code==='production.startExecution'))return null;
 return <details className="business-group touch-start-exercise-host"><summary>换人后重新准备开工 · 独立演练</summary><div className="group-content"><TouchStartHandoverReview product={product} model={model} source={source}/></div></details>;
}
