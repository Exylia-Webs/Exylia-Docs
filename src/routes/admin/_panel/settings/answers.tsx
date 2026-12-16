import { ActionForm, NumberInput, SettingRow, SettingsSection } from "@exylia-webs/ui";
import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { useSettingsActions } from "@/lib/admin-actions";
import { adminHead, useAdminText } from "@/lib/admin-text";

const settings = getRouteApi("/admin/_panel/settings");

/** Platform settings › Answers: how each call is made and how much every visitor together may spend a month. */
export const Route = createFileRoute("/admin/_panel/settings/answers")({
  head: ({ matches }) => adminHead(matches, (a) => `${a.settings.meta} · ${a.settings.answers.title}`),
  component: Answers,
});

function Answers() {
  const { ai, updatedAt } = settings.useLoaderData();
  const t = useAdminText().settings;
  const { save } = useSettingsActions();
  return (
    <ActionForm action={save} saveBar>
      <input type="hidden" name="section" value="answers" />
      {/* Remounted on each save: NumberInput keeps its own value and would go back to the defaults it mounted with. */}
      <SettingsSection key={String(updatedAt)} id="answers" title={t.answers.title} description={t.answers.hint}>
        <SettingRow label={t.answers.maxTokens} tip={t.answers.maxTokensHint}>
          <NumberInput name="maxTokens" aria-label={t.answers.maxTokens} defaultValue={ai.maxTokens} min={64} max={64000} unit={t.answers.tokens} required />
        </SettingRow>
        <SettingRow label={t.answers.timeout} tip={t.answers.timeoutHint}>
          <NumberInput name="timeoutSeconds" aria-label={t.answers.timeout} defaultValue={ai.timeoutSeconds} min={1} max={600} unit="s" required />
        </SettingRow>
        <SettingRow label={t.answers.monthlyTokens} tip={t.answers.monthlyTokensHint}>
          <NumberInput name="monthlyTokens" aria-label={t.answers.monthlyTokens} defaultValue={ai.monthlyTokens} min={0} unit={t.answers.tokens} required />
        </SettingRow>
      </SettingsSection>
    </ActionForm>
  );
}
