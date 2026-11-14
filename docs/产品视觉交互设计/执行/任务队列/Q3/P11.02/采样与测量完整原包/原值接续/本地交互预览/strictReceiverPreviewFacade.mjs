import {types} from 'node:util';

export function hasPrimitivePreviewCommandType(command){
  if(!command||typeof command!=='object'||Array.isArray(command)||types.isProxy(command))return false;
  const descriptor=Object.getOwnPropertyDescriptor(command,'type');
  return !!descriptor&&Object.hasOwn(descriptor,'value')&&typeof descriptor.value==='string';
}

// Keeps the existing controller's private history, pending key, draft and CAS.
// This guard never converts an object to a property key or calls user accessors.
export function createStrictReceiverPreviewFacade(controller){
  return Object.freeze({
    read:()=>controller.read(),
    dispatch(command){
      if(!hasPrimitivePreviewCommandType(command))return {ok:false,error:'invalid_command',view:controller.read()};
      return controller.dispatch(command);
    }
  });
}
