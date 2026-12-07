"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { DEFAULT_PREFS, storage, type Prefs } from "@/lib/storage";
import { t as translate, type I18nKey } from "@/lib/i18n";

interface Ctx {
  prefs: Prefs;
  setPrefs: (p: Partial<Prefs>) => void;
  t: (k: I18nKey) => string;
  ready: boolean;
}
const PrefsContext = createContext<Ctx | null>(null);

export function PrefsProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setState] = useState<Prefs>(DEFAULT_PREFS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setState(storage.getPrefs());
    sync();
    setReady(true);
    window.addEventListener("hangup:prefs", sync);
    return () => window.removeEventListener("hangup:prefs", sync);
  }, []);

  useEffect(() => {
    document.documentElement.lang = prefs.lang;
  }, [prefs.lang]);

  const setPrefs = useCallback((p: Partial<Prefs>) => setState(storage.setPrefs(p)), []);
  const t = useCallback((k: I18nKey) => translate(prefs.lang, k), [prefs.lang]);

  return <PrefsContext.Provider value={{ prefs, setPrefs, t, ready }}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const c = useContext(PrefsContext);
  if (!c) throw new Error("usePrefs outside PrefsProvider");
  return c;
}
