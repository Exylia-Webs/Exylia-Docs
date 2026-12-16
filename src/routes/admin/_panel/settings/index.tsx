import { AiProviderSettings } from "@exylia-webs/ui/admin";
import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { useSettingsActions } from "@/lib/admin-actions";
import { adminHead, useAdminText } from "@/lib/admin-text";

/** The providers' own endpoints, used when the base URL is empty (the assistant core's defaults). */
const DEFAULT_URL = { openai: "https://api.openai.com/v1", ollama: "http://localhost:11434/v1", openrouter: "https://openrouter.ai/api/v1", anthropic: "https://api.anthropic.com/v1" };

const settings = getRouteApi("/admin/_panel/settings");

/** Platform settings › AI provider: the model behind the docs assistant, and its connection. */
export const Route = createFileRoute("/admin/_panel/settings/")({
  head: ({ matches }) => adminHead(matches, (a) => a.settings.meta),
  component: AiProvider,
});

function AiProvider() {
  const { ai, providers, updatedAt } = settings.useLoaderData();
  const a = useAdminText();
  const { save, test } = useSettingsActions();
  // Remounted on each save, so the fields show what was stored (their inputs keep the defaults they mounted with).
  return <AiProviderSettings key={String(updatedAt)} action={save} test={test} hidden={{ section: "ai" }} ai={ai} providers={providers} defaultUrls={DEFAULT_URL} profiles={ai.profiles} baseUrlPlaceholder={a.settings.ai.baseUrlPlaceholder} />;
}
