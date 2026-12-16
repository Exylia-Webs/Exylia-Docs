import type { ActionState } from "@exylia-webs/ui";
import { isRedirect, useRouter } from "@tanstack/react-router";
import { useAdminText } from "@/lib/admin-text";
import { saveAi, testAi } from "@/server/admin";

/** The settings forms' actions: the posted fields to the server function, then the page's data again (the hero's "last changed"). */
export function useSettingsActions() {
  const router = useRouter();
  const unavailable = useAdminText().settings.errors.unavailable;
  const save = async (_: ActionState, form: FormData): Promise<ActionState> => {
    const fields = Object.fromEntries([...form.entries()].filter((entry): entry is [string, string] => typeof entry[1] === "string"));
    let result: ActionState;
    try {
      result = await saveAi({ data: fields as never });
    } catch (error) {
      // Signed out goes to the login; anything else (offline, a server error) is a line in the save bar, not a broken page.
      if (isRedirect(error)) throw error;
      return { error: unavailable };
    }
    // After the form's action settles, not inside it: a reload awaited here commits inside React's form
    // transition, and the inputs kept the old defaults (one save behind).
    if (result?.ok) setTimeout(() => void router.invalidate().catch(() => undefined));
    return result;
  };
  return { save, test: () => testAi() };
}
