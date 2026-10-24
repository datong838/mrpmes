import React from 'react';
// One row model, two presentations. CSS exposes exactly one at each breakpoint.
export function ReportExampleRows({label,headers,rows,selected}){
 return <><div className="table-wrap report-example-table" tabIndex={0} aria-label={label}><table><thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map(row=><tr key={row.id} className={selected===row.id?'report-example-selected':''}>{row.cells.map((cell,i)=><td key={i}>{cell}</td>)}</tr>)}</tbody></table></div>
  <div className="report-example-mobile" aria-label={label+' · 卡片阅读'}>{rows.map(row=><article key={row.id} className={selected===row.id?'report-example-selected':''}><h4>{row.cells[0]}</h4><dl>{row.cells.slice(1,-1).map((cell,i)=><div key={i}><dt>{headers[i+1]}</dt><dd>{cell}</dd></div>)}</dl>{row.cells.at(-1)}</article>)}</div>
 </>;
}
