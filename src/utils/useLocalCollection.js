import { useCallback, useEffect, useState } from "react";

const PREFIX = "urbannest_";

function load(key, seed) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw) return JSON.parse(raw);
  } catch {
    // fall through to seed
  }
  return seed;
}

// Persists an array/object collection to localStorage, seeded once from
// mock JSON data. Edits made in the app (new complaints, notice posts,
// mess menu changes, student edits) survive reloads without a backend.
export function useLocalCollection(key, seed) {
  const [data, setData] = useState(() => load(key, seed));

  useEffect(() => {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(data));
    } catch {
      // storage full or unavailable — edits just won't persist this session
    }
  }, [key, data]);

  const reset = useCallback(() => setData(seed), [seed]);

  return [data, setData, reset];
}
