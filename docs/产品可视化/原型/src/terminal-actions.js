import directory from './terminal-design.json';
const byUnit=new Map(directory.rows.map(r=>[r.unit,r]));
export {directory as terminalPresentationDirectory};
export function terminalTaskActions(pageId,actions,client){return actions.filter(a=>{const row=byUnit.get(a.unit);return row?.av===a.av&&row.pages.includes(pageId)&&row[client]===true})}
