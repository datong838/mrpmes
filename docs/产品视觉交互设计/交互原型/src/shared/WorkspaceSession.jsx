import React, { createContext, useContext, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { seedProductionChain } from './seedProductionChain';

// Synthetic prototype state for this app lifetime. No storage, network or business authority.
const WorkspaceSession = createContext(null);
export function WorkspaceSessionProvider({ children }) {
  const values = useRef(null);
  if (values.current === null) {
    values.current = new Map();
    const params = new URLSearchParams(window.location.search);
    seedProductionChain(values.current, {
      startBeforeScheduling: params.get('designReview') === '1' && params.get('planningReview') === 'start',
    });
  }
  return <WorkspaceSession.Provider value={values.current}>{children}</WorkspaceSession.Provider>;
}
function useSession() {
  const values = useContext(WorkspaceSession);
  if (!values) throw new Error('WorkspaceSessionProvider is required');
  return values;
}
// For navigation into an unmounted workspace: publish the destination view
// before the browser changes the hash and unmounts the current component.
export function useWorkspaceNavigationState() {
  const values = useSession();
  return (key, value) => values.set(key, value);
}
export function useWorkspaceState(key, initialValue) {
  const values = useSession();
  const [value, setValue] = useState(() => values.has(key) ? values.get(key) : typeof initialValue === 'function' ? initialValue() : initialValue);
  useLayoutEffect(() => { values.set(key, value); }, [values, key, value]);
  return [value, setValue];
}
export function useWorkspaceReducer(key, reducer, initialize) {
  const values = useSession();
  const [value, dispatch] = useReducer(reducer, null, () => values.has(key) ? values.get(key) : initialize());
  useLayoutEffect(() => { values.set(key, value); }, [values, key, value]);
  return [value, dispatch];
}

// Read only: never initialize a second reducer or write back a producer's state.
// Consumers mount after route navigation; this is an app-session snapshot, not a live service read.
export function useWorkspaceSnapshot(key) {
  return useSession().get(key);
}
