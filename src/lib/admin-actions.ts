import type { ActionState } from "@exylia-webs/ui";
import { useRouter } from "@tanstack/react-router";
import { saveAi, testAi } from "@/server/admin";

/** The settings forms' actions: the posted fields to the server function, then the page's data again (the hero's "last changed"). */
export function useSettingsActions() {
  const router = useRouter();
  const save = async (_: ActionState, form: FormData): Promise<ActionState> => {
    const fields = Object.fromEntries([...form.entries()].filter((entry): entry is [string, string] => typeof entry[1] === "string"));
    const result = await saveAi({ data: fields as never });
    // After the form's action settles, not inside it: a reload awaited here commits inside React's form
    // transition, and the inputs kept the old defaults (one save behind).
    if (result?.ok) setTimeout(() => void router.invalidate().catch(() => undefined));
    return result;
  };
  return { save, test: () => testAi() };
}
