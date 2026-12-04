import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { translator } from "./messages.js";

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try { return localStorage.getItem("portfolio-language") === "en" ? "en" : "es"; }
    catch { return "es"; }
  });
  const t = useMemo(() => translator(language), [language]);
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = t("Portfolio 3D Interactivo");
    try { localStorage.setItem("portfolio-language", language); } catch { /* Storage is optional. */ }
  }, [language, t]);
  const value = useMemo(() => ({ language, setLanguage, t }), [language, t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() { return useContext(LanguageContext); }
