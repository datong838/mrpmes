import fs from 'node:fs';
import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true},appType:'custom'});
try{
 const {fieldLabel}=await server.ssrLoadModule('/src/BusinessForm.jsx');
 const forms=JSON.parse(fs.readFileSync('public/data/forms.json','utf8'));
 const groups=new Map();
 for(const form of forms.actions)for(const field of [...form.fields,...(form.overlayFields||[])]){
  if(['schemaVersion','idempotencyKey','tenantId','actorId','commandRevisionId'].includes(field.path))continue;
  const label=fieldLabel(field);if(!/^[A-Za-z_$][A-Za-z0-9_$.[\]-]*$/.test(label))continue;
  if(!groups.has(label))groups.set(label,{label,positions:0,examples:[]});const g=groups.get(label);g.positions++;
  if(g.examples.length<3)g.examples.push({unit:form.unit,code:form.code,path:field.path,description:field.description||null,source:field.source||form.rootSource});
 }
 const candidates=[...groups.values()].sort((a,b)=>b.positions-a.positions||a.label.localeCompare(b.label));
 const record={revision:'VIS-0001',generatedAt:new Date().toISOString(),scope:'原常规及候选补充结构位置的英文字段标签候选；未含分支递归、枚举、只读业务正文或全部可见性，不能代人工语义审查',candidateLabels:candidates.length,candidatePositions:candidates.reduce((n,c)=>n+c.positions,0),candidates};
 fs.writeFileSync('../核查/业务字段中文标签待核.json',JSON.stringify(record,null,2)+'\n');console.log(JSON.stringify({labels:record.candidateLabels,positions:record.candidatePositions,top:candidates.slice(0,35).map(c=>[c.label,c.positions,c.examples[0].code])}));
}finally{await server.close()}
