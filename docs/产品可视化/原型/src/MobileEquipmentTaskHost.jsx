import React from 'react';
import {MobileEquipmentTaskReview} from './MobileEquipmentTaskReview';
const required=[['UNIT515-3d803cb25173a9df9693f73f','AV458-5eaae9389d2c754f004b','maintenance.acceptAssignment'],['UNIT515-b76fd97657ba31597cbd8fd4','AV458-611231d0a82b1e05dc98','maintenance.startWork'],['UNIT515-d3f72bc4ba0aab44db0a1c01','AV458-e8e2fddffd4b88e2cf4c','maintenance.submitCompletion']];
export default function MobileEquipmentTaskHost({pageId,client,actions,product,model,source}){
 if(pageId!=='EQ-02'||client!=='mobile'||!Array.isArray(actions)||!required.every(([unit,av,code])=>actions.some(a=>a?.unit===unit&&a.av===av&&a.code===code&&a.caller==='interactive_main')))return null;
 return <details className="business-group mobile-equipment-exercise-host"><summary>本人接责、作业与完工 · 独立任务教学</summary><div className="group-content"><MobileEquipmentTaskReview product={product} model={model} source={source}/></div></details>;
}
