import {initialProfileState,profileReducer,captureProfilePublicationReader,flushLocalProfileInvalidations} from '../../交互原型/src/domains/parameterProfiles/profileModel.js';

// An isolated LOCAL session: the author handle is not reconstructible from UI state.
const owners=new WeakMap();
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
export function createLocalProfileExternalSession(){
 const owner=Object.freeze({kind:'local_profile_external_author'}),p={state:initialProfileState(),snapshot:null,busy:false,listeners:new Set()};
 p.snapshot=freeze(structuredClone(p.state));owners.set(owner,p);return owner;
}
export function readLocalProfileSnapshot(owner){return owners.get(owner)?.snapshot||null;}
export function subscribeLocalProfileSnapshot(owner,callback){const p=owners.get(owner);if(!p||typeof callback!=='function')return null;p.listeners.add(callback);let active=true;return()=>{if(!active)return;active=false;p.listeners.delete(callback);};}
export function dispatchLocalProfile(owner,action){
 const p=owners.get(owner);if(!p||p.busy||!action||typeof action!=='object')return false;
 p.busy=true;const previous=p.state,scope=previous.cases?.[previous.selected]?.caseInstance;let completed=false;
 try{const next=profileReducer(previous,action);p.state=next;p.snapshot=freeze(structuredClone(next));completed=true;return true;}
 finally{if(scope)flushLocalProfileInvalidations(scope);if(completed)for(const cb of [...p.listeners]){try{cb();}catch{}}p.busy=false;}
}
export function issueLocalProfileReader(owner){const p=owners.get(owner);return p&&!p.busy?captureProfilePublicationReader(p.state):null;}
