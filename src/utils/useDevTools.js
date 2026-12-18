import { useEffect, useState } from "react";

const WIDTH_THRESHOLD = 100;
const HEIGHT_THRESHOLD = 120;
const DEBUGGER_THRESHOLD_MS = 100;
const CHECK_INTERVAL_MS = 500;

export const REDIRECT_URL = "https://www.google.com/";

// Set VITE_DISABLE_DEVTOOLS_GUARD=true in .env.local to work on the app locally.
const isGuardDisabled = () => import.meta.env.VITE_DISABLE_DEVTOOLS_GUARD === "true";

// 1) Docked DevTools: window outer size is bigger than the viewport
const checkBySize = () => {
  const widthDiff = window.outerWidth - window.innerWidth;
  const heightDiff = window.outerHeight - window.innerHeight;
  return widthDiff > WIDTH_THRESHOLD || heightDiff > HEIGHT_THRESHOLD;
};

// 2) Works for docked AND undocked DevTools: `debugger` only pauses
//    execution when DevTools is open, so the elapsed time jumps.
const checkByDebugger = () => {
  const start = performance.now();
  // eslint-disable-next-line no-debugger
  debugger;
  return performance.now() - start > DEBUGGER_THRESHOLD_MS;
};

// 3) Chrome evaluates getters on logged objects only when the console is open
const checkByConsole = () => {
  let detected = false;
  const probe = new Error();
  Object.defineProperty(probe, "stack", {
    get() {
      detected = true;
      return "";
    },
  });
  // eslint-disable-next-line no-console
  console.debug(probe);
  return detected;
};

export const isInspectOpen = () => {
  if (isGuardDisabled()) return false;
  return checkBySize() || checkByConsole() || checkByDebugger();
};

let monitorStarted = false;

// Runs outside React so it works on first load / direct URL entry,
// before any component has mounted.
export const startDevToolsMonitor = () => {
  if (monitorStarted || typeof window === "undefined" || isGuardDisabled()) return;
  monitorStarted = true;

  const run = () => {
    if (isInspectOpen()) {
      window.location.replace(REDIRECT_URL);
    }
  };

  run();
  setInterval(run, CHECK_INTERVAL_MS);
  window.addEventListener("resize", run);
  window.addEventListener("focus", run);
};

const useDevTools = () => {
  // Initial value computed immediately so nothing renders while DevTools is open
  const [isOpen, setIsOpen] = useState(() => isInspectOpen());

  useEffect(() => {
    const check = () => setIsOpen(isInspectOpen());

    check();
    const interval = setInterval(check, CHECK_INTERVAL_MS);
    window.addEventListener("resize", check);

    return () => {
      clearInterval(interval);
      window.removeEventListener("resize", check);
    };
  }, []);

  return isOpen;
};

export default useDevTools;
