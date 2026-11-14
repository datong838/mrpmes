import {registerHooks} from 'node:module';
const aliases=new Map([
 [new URL('../本地测量工作单元3/actual-reconcile来源/actualReconciliationOriginalRegistry.v2.mjs',import.meta.url).href,new URL('../本地测量工作单元3/actual-reconcile来源/actualReconciliationOriginalRegistry.v4.mjs',import.meta.url).href],
 [new URL('../本地归约完整回执/reconciliationPacket.mjs',import.meta.url).href,new URL('../本地归约完整回执/reconciliationPacket.v3.mjs',import.meta.url).href],
]);
// Explicit candidate dependency selection. Root e90 and O4 are executed unchanged;
// no spoofed source bytes, private state injection or archived owner restoration.
registerHooks({resolve(specifier,context,nextResolve){const result=nextResolve(specifier,context);return aliases.has(result.url)?{...result,url:aliases.get(result.url)}:result;}});
await import('./verify-actual-reconciliation-historical-proof-v4.mjs');
