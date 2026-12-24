"use client";

import { useEffect } from "react";

/** Ctrl+K / Cmd+K and "/" open search; "/" stays a plain character while typing. */
export function useSearchHotkey(onOpen: () => void) {
  useEffect(() => {
    function handler(event: KeyboardEvent) {
      const combo = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      const slash = event.key === "/" && !event.metaKey && !event.ctrlKey && !(event.target as HTMLElement).closest?.("input, textarea, select, [contenteditable=true]");
      if (combo || slash) {
        event.preventDefault();
        onOpen();
      }
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onOpen]);
}
