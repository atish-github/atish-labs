import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const KEY = "theme";
const CHANGED = "themechange";

/**
 * Runs in <head> before the first paint, so a chosen theme never flashes.
 * Without a stored choice the page follows the system.
 */
export const themeScript = `try{var t=localStorage.getItem("${KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

const systemIsDark = () => window.matchMedia("(prefers-color-scheme: dark)");

function currentTheme(): Theme {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === "light" || chosen === "dark") return chosen;
  return systemIsDark().matches ? "dark" : "light";
}

export function setTheme(theme: Theme) {
  const root = document.documentElement;
  // Choosing what the system uses anyway means following the system again
  const followsSystem = theme === (systemIsDark().matches ? "dark" : "light");
  if (followsSystem) delete root.dataset.theme;
  else root.dataset.theme = theme;
  try {
    if (followsSystem) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, theme);
  } catch {
    // storage is blocked: the choice lasts until the page is reloaded
  }
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(onChange: () => void) {
  const system = systemIsDark();
  system.addEventListener("change", onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    system.removeEventListener("change", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

/** The theme on screen; "light" while prerendering, where it cannot be known. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, currentTheme, () => "light");
}
