import { createContext, useContext, createElement } from "react";
import en from "./en";

// English only for now. The Arabic version (ar.js, /ar routes, language switch) was removed on 2026-12-19;
// see the "Remove the Arabic version" commit in git history to restore it.
export const DICTS = { en };
const LangCtx = createContext(en);

export const LangProvider = ({ lang, children }) => createElement(LangCtx.Provider, { value: DICTS[lang] || en }, children);
export const useT = () => useContext(LangCtx);

// Prefix an internal path for the current language (no prefix while the site is English only)
export const usePath = () => {
  const t = useT();
  return (p) => (t.prefix ? (p === "/" ? t.prefix : t.prefix + p) : p);
};

