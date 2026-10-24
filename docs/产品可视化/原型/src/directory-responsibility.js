export const directoryReferenceStrengths={identity:{label:'目录存在',meaning:'在原FK实际适用的非空分支内，保证同租户目录身份存在；不证明真实领域对象或当前资格。'},kind:{label:'目录存在＋类型',meaning:'在原约束实际适用分支内，这条FK还约束目录类型一致；真实领域目标存在、当前资格仍由受准领域writer核。'},typed_value:{label:'目录存在＋类型＋对象值',meaning:'在原约束实际适用分支内，这条FK同时约束目录类型和对象值；目录到真实领域行仍不是动态数据库外键。'}};
export function directoryGuideMatches(data,model){return Boolean(data&&model&&['path','sha256'].every(k=>data.modelSource?.[k]===model.source?.[k])&&data.entities?.length===390&&data.directoryColumns?.length===6);}
export function directoryResponsibilityWindow(data,{mode='entities',query='',page=0,strength='all'}={}){
 const terms=String(query).trim().toLowerCase().split(/\s+/).filter(Boolean),rows=mode==='references'?data.references:data.entities;
 const filtered=rows.filter(r=>(mode!=='references'||strength==='all'||r.strength===strength)&&terms.every(term=>[r.kind,r.table,r.title,r.domain,r.owner,...(r.columns||[]),...(r.targetColumns||[])].join(' ').toLowerCase().includes(term)));
 const pages=Math.max(1,Math.ceil(filtered.length/6)),current=Math.min(pages-1,Math.max(0,Number.isFinite(page)?Math.floor(page):0));return {filtered,rows:filtered.slice(current*6,current*6+6),page:current,pages};
}
