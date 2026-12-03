import pg from 'pg';
import fs from 'fs';
const model=JSON.parse(fs.readFileSync('/Users/ddt/work/projects/aiagent/mrpmes/cloud/db/baseline-161/model-proposal.json','utf8'));
const rows=[];
for(const t of model.tables){
  for(const c of (t.columns||[])){
    if(c.default_sql) rows.push({table:t.name,col:c.name,def:String(c.default_sql).slice(0,40),nullable:c.nullable});
  }
}
console.log('带默认值的列数', rows.length);
const byDef={};
for(const r of rows) byDef[r.def]=(byDef[r.def]||0)+1;
console.log('\n最常见的默认值:');
Object.entries(byDef).sort((a,b)=>b[1]-a[1]).slice(0,12).forEach(([k,v])=>console.log('  ',String(v).padStart(4),k));
console.log('\nstatus/kind 类列带默认值的（重点）:');
for(const r of rows.filter(x=>/status|kind|state|mode|basis/i.test(x.col))) console.log('  ',r.table.padEnd(30),r.col.padEnd(22),r.def);
