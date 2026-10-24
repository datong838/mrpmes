const choices=[
 {pageId:'PLN-02',unit:'UNIT515-4fe1dc5ac7ae472332131c03',av:'AV458-71eff72d09f3d2d23ba5',code:'schedule.simulate',title:'排程候选仿真',preparation:'固定真实排程输入、源摘要、算法与求解条件；候选、阻断和未完整分别解释。',boundary:'候选可行不等实时空闲或正式派工，不建立预约、材料预留或现场指令。'},
 {pageId:'DOC-03',unit:'UNIT515-a18403c5ccd78a89a61e0cab',av:'AV460-f369bafb4b5b60a15428',code:'formula.simulateDraft',title:'受控公式案例模拟',preparation:'固定公式、控制版本、程序、编译报告、全部必需案例与独立预期；在原入口选择业务模拟分支。',boundary:'模拟报告不产生实际业务公式执行、报价或报工事实；退役影响是原入口另一准确分支。'},
 {pageId:'ADM-02',unit:'UNIT515-1bb57d0a43bd98b24516cb64',av:'AV460-d7e4d3168abd4d97d42b',code:'rule.simulateDraft',title:'规则独立业务仿真',preparation:'固定规则稿、控制版本、内容与范围、受准算法和独立案例套件；在原入口选择业务仿真分支。',boundary:'范围冲突和退役影响另有原分支；仿真通过不等批准、发布或实际业务采用。'}
];
export function aiSimulationReview({product,page,client}){
 if(!page||!['desktop','web'].includes(client))return {kind:'unprepared',choices:[]};
 const selected=choices.filter(c=>c.pageId===page.pageId&&page.actualActions.some(a=>a.unit===c.unit&&a.av===c.av&&a.exposedAsButton===true)&&product.actions.some(a=>a.unit===c.unit&&a.av===c.av&&a.code===c.code));
 return {kind:page.pageId==='SAL-03'?'independent_order_example':selected.length?'exact_preparation':'unprepared',choices:selected};
}
