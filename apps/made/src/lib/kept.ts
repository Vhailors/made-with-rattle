import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

// A private window or a blocked site throws on every storage access. The words then
// live here, and last until the page closes.
const fallback = new Map<string, string>();

export function readKept(key: string) {
  const held = fallback.get(key);

  if (held !== undefined) return held;

  try {
    return window.localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export function keep(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
    fallback.delete(key);
  } catch {
    fallback.set(key, value);
  }

  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** A line of text kept in this browser only. Empty on the server and until the page has loaded. */
export function useKept(key: string) {
  return useSyncExternalStore(
    subscribe,
    () => readKept(key),
    () => "",
  );
}
