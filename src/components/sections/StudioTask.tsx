"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useState } from "react";

type Draft = { id: string; fields: Map<string, unknown> };
export const StudioTask = createContext<Draft | null>(null);

// Only the selected studio is mounted: no hidden editors, duplicated IDs or background jobs.
// Unsubmitted personal details stay in this page's memory, never in the URL or web storage.
export function useStudioTask<T extends string>(options: readonly { id: T }[], initial: T) {
  const [id, setId] = useState<T>(initial);
  const [drafts] = useState(() => options.map(item => ({
    id: item.id, fields: new Map<string, unknown>(),
  })));
  useEffect(() => {
    function readFragment() {
      const selected = options.find(item => location.hash === "#write-" + item.id);
      if (selected) setId(selected.id);
    }
    readFragment();
    window.addEventListener("hashchange", readFragment);
    return () => window.removeEventListener("hashchange", readFragment);
  }, [options]);

  function select(next: T) {
    setId(next);
    if (location.hash.startsWith("#write-")) {
      history.replaceState(history.state, "", "#write-" + next);
    }
  }
  return { id, select, draft: drafts.find(item => item.id === id)! };
}

export function useDraftField<T>(name: string, initial: T) {
  const task = useContext(StudioTask);
  const [value, setValue] = useState<T>(() =>
    task?.fields.has(name) ? task.fields.get(name) as T : initial
  );
  useLayoutEffect(() => {
    task?.fields.set(name, value);
  }, [name, task, value]);
  return [value, setValue] as const;
}
