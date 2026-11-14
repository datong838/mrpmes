import React, { createContext, useCallback, useContext, useInsertionEffect, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from 'react';

// Synthetic state survives workspace unmounts for this provider lifetime only.
// The original DTO is retained in the same Map; this store grants no authority.
const WorkspaceSession = createContext(null);
const stores = new WeakMap();
export function WorkspaceSessionProvider({ children }) {
  const values = useRef(new Map());
  return <WorkspaceSession.Provider value={values.current}>{children}</WorkspaceSession.Provider>;
}
function useSession() {
  const values = useContext(WorkspaceSession);
  if (!values) throw new Error('WorkspaceSessionProvider is required');
  return values;
}
function entryFor(values, key) {
  let entries = stores.get(values);
  if (!entries) { entries = new Map(); stores.set(values, entries); }
  let entry = entries.get(key);
  if (!entry) {
    const listeners = new Set();
    entry = {
      subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
      commit(next) {
        if (values.has(key) && Object.is(values.get(key), next)) return;
        values.set(key, next);
        for (const listener of [...listeners]) listener();
      },
      set(update, initial) {
        const previous = values.has(key) ? values.get(key) : initial;
        entry.commit(typeof update === 'function' ? update(previous) : update);
      },
    };
    entries.set(key, entry);
  }
  return entry;
}
export function useWorkspaceState(key, initialValue) {
  const values = useSession();
  const entry = entryFor(values, key);
  // An abandoned render must not occupy the provider's Map with its initial DTO.
  const initial = useMemo(() => values.has(key) ? values.get(key) : typeof initialValue === 'function' ? initialValue() : initialValue, [values, key]);
  const getSnapshot = useCallback(() => values.has(key) ? values.get(key) : initial, [values, key, initial]);
  const value = useSyncExternalStore(entry.subscribe, getSnapshot, getSnapshot);
  useLayoutEffect(() => { if (!values.has(key)) entry.commit(initial); }, [values, key, entry, initial]);
  const setValue = useCallback(update => entry.set(update, initial), [entry, initial]);
  return [value, setValue];
}
export function useWorkspaceReducer(key, reducer, initialize) {
  const currentReducer = useRef(reducer);
  // Commit the reducer before child layout effects may dispatch. No store or
  // React state is written during this insertion effect. Aborted renders do not
  // replace the reducer used by an already committed dispatch.
  useInsertionEffect(() => { currentReducer.current = reducer; }, [reducer]);
  const [value, setValue] = useWorkspaceState(key, initialize);
  const dispatch = useCallback(action => setValue(previous => currentReducer.current(previous, action)), [setValue]);
  return [value, dispatch];
}

// Same-provider read-only lookup: no initialization, cloning or authority.
export function useWorkspaceReader(key) {
  const values = useSession();
  return useCallback(() => values.get(key), [values, key]);
}
