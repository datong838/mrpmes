// Display only the unit from this readable order's own preserved source.
// Missing, conflicting or mismatched evidence remains explicitly unresolved.
export function planningOrderLineLabel(order,line){
 if(order?.state!=='readable'||order.reader!==true||order.pending||order.order?.state!=='confirmed'||!Array.isArray(order.lines)||!order.lines.includes(line))return '订单资料当前不可读或尚未确认';
 const confirmations=(order.records||[]).filter(r=>r.command==='confirm'&&r.response?.command==='order.confirm'&&r.response?.result?.orderId===order.order.id&&r.response?.result?.orderVersion===order.order.version);
 if(confirmations.length!==1||!Array.isArray(confirmations[0].response.result.confirmedLineIds)||!confirmations[0].response.result.confirmedLineIds.includes(line.id))return '订单确认原结果待核';
 const archive=order?.archive,rows=archive?.preimage?.lines,uoms=archive?.preimage?.sourceOriginals?.uoms;
 const matches=Array.isArray(rows)?rows.filter(r=>r.id===line?.draftLineId):[];
 const source=matches.length===1?matches[0]:null,quantity=line?.quantity;
 const units=uoms&&typeof uoms==='object'?Object.values(uoms).filter(u=>u?.id===quantity?.uomId):[];
 const sameQuantity=archive?.id===order.order.sourceDraftRevisionId&&line?.orderId===order.order.id&&source?.clientLineKey===line?.clientLineKey&&source?.body?.quantity?.uomId===quantity?.uomId&&source?.body?.quantity?.value===quantity?.value;
 const unit=sameQuantity&&units.length===1&&typeof units[0].name==='string'&&units[0].name.trim()?units[0].name:'单位待核';
 return `${order?.order?.customerOrderNo||'已确认订单'} · 第${(order?.lines||[]).indexOf(line)+1}行 · ${quantity?.value??'数量待核'} · ${unit}`;
}
