"use client";
import { createContext, useContext, useEffect } from "react";

const ThemeContext = createContext();

/** Keep existing theme callers compatible while dark mode is disabled. */
const applyLightTheme = () => {
  if (typeof window === "undefined") return;
  document.documentElement.setAttribute("data-theme", "light");
  try {
    localStorage.setItem("theme", "light");
  } catch {
    // Light mode also works when browser storage is unavailable.
  }
};

export const ThemeProvider = ({ children }) => {
  useEffect(() => {
    applyLightTheme();
    const handleStorage = (event) => {
      if (event.key === "theme" || event.key === null) applyLightTheme();
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme: "light", toggleTheme: applyLightTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
