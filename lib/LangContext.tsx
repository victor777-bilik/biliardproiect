"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";
import type { Lang } from "./i18n";

const LANGS: Lang[] = ["ro", "en", "ru"];
const KEY = "lang";

// Limba persistă în localStorage. O citim cu useSyncExternalStore (în loc de
// useState + useEffect) ca să evităm setState-ul sincron din efect (cascading
// renders) și să avem un snapshot de server stabil → fără hydration mismatch.
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb); // sincronizare între tab-uri
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

function citesteLimba(): Lang {
  const salvat = localStorage.getItem(KEY) as Lang | null;
  return salvat && LANGS.includes(salvat) ? salvat : "ro";
}

interface LangCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
}

const LangContext = createContext<LangCtx>({ lang: "ro", setLang: () => {} });

export function LangProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore(
    subscribe,
    citesteLimba,
    () => "ro" as Lang // snapshot de server = default-ul din <html lang="ro">
  );

  const setLang = useCallback((l: Lang) => {
    localStorage.setItem(KEY, l);
    listeners.forEach((cb) => cb()); // notifică abonații din acest tab
  }, []);

  // ține atributul <html lang> sincron cu limba aleasă (SEO + accesibilitate),
  // inclusiv la montare când limba vine din localStorage
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <LangContext.Provider value={{ lang, setLang }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}
