// No sockets/listeners, owners, timers or filesystem writes. Explicit model.
export const model={servers:[],units:0,facades:0,writes:0};
export const http={createServer(handler){const s={handler,closed:false,error:null,resolve:null,once(type,cb){if(type==='error')this.error=cb;},listen(port,host,cb){this.args={port,host};this.resolve=cb;},close(cb){this.closed=true;cb?.();},address(){return {port:12345};}};model.servers.push(s);return s;}};
export const fs={writeFileSync(){model.writes++;},readFileSync(){throw Error('no asset request in model');}};
export const Unit={createInitialResultPublicationUnit(){model.units++;return {controller:Object.freeze({synthetic:true})};},inspectInitialResultPublicationUnit(){return {synthetic:true};}};
export function createInitialResultPublicationPreviewFacade(){model.facades++;return {synthetic:true};}
export function prefix(){return {initialResultClosedSources:{complete:true,status:'ready',lease:{},sourceReady:{}},initialResultPublication:{logicalRequest:{}},normalizedDraftGateway:{},originalValuePreview:{controller:{}}};}
