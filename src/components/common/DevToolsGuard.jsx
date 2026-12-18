import { useEffect } from "react";
import useDevTools, { REDIRECT_URL } from "../../utils/useDevTools";

const DevToolsGuard = ({ children }) => {
  const isOpen = useDevTools();

  useEffect(() => {
    if (isOpen) {
      // Inspect opened: send the user to Google
      window.location.replace(REDIRECT_URL);
    }
  }, [isOpen]);

  // Don't render the app while redirecting
  if (isOpen) return null;

  return children;
};

export default DevToolsGuard;
