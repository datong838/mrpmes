// Synthetic trusted-hook model only. No real Root owner/prefix is created.
const roots=new WeakMap(),proofs=new WeakMap();
export function registerSynthetic(state,head){roots.set(state.owner,{head,epoch:0,read:true});}
export function readLocalBornHead(state,key){const r=roots.get(state.owner);if(!r?.read||r.head.sourceCommandKey!==key)throw Error('synthetic current read denied');proofs.set(r.head,{root:r,epoch:r.epoch});return r.head;}
export function verifyLocalBornHead(state,head){const r=roots.get(state.owner),p=proofs.get(head);if(!r?.read||p?.root!==r||p.epoch!==r.epoch)throw Error('synthetic old/foreign proof');return head;}
export function setCurrent(state,read){const r=roots.get(state.owner);r.read=read;r.epoch++;}
