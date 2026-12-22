import { useIsMac } from "@exylia-webs/ui";

/** The search shortcut as this keyboard writes it. */
export function ModK() {
  return <>{useIsMac() ? "⌘K" : "Ctrl K"}</>;
}
