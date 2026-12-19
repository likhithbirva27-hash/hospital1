import { useEffect, useState } from "react";
import { api, BACKEND_ENABLED } from "./api";
import { HOSPITALS, DOCTORS, COSTS } from "../config/directory";

const STATIC = { hospitals: HOSPITALS, doctors: DOCTORS, costs: COSTS };
const cache = {};

// Returns the published list for "hospitals", "doctors" or "costs".
// With the backend running, a list saved in the dashboard replaces the one in config/directory.js.
// If the backend is unreachable or that list is still empty, the config list is shown.
export function useDirectory(kind) {
  const [items, setItems] = useState(() => cache[kind] || STATIC[kind].filter((i) => i.published !== false));
  useEffect(() => {
    if (!BACKEND_ENABLED || cache[kind]) return undefined;
    let alive = true;
    api.get(`/directory/${kind}`)
      .then(({ data }) => {
        if (Array.isArray(data) && data.length) {
          cache[kind] = data;
          if (alive) setItems(data);
        }
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [kind]);
  return items;
}

// Clears the cache after the dashboard saves a change, so the site shows it without a reload.
export const clearDirectoryCache = (kind) => { delete cache[kind]; };

// Picks the right language from a { en, ar } field; plain strings are returned as they are.
export const loc = (v, lang) => (v && typeof v === "object" ? v[lang] || v.en || "" : v || "");

export const byId = (list, id) => list.find((x) => x.id === id);

export const uniq = (values) => [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));

// Case-insensitive match of every word in q against the given text parts.
export const matches = (q, ...parts) => {
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = parts.flat().filter(Boolean).join(" ").toLowerCase();
  return words.every((w) => hay.includes(w));
};
