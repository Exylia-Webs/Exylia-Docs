import { NotFoundByPath, ThemeProvider } from "@exylia-webs/ui";
import { notFoundMessages } from "@exylia-webs/ui/messages/notFound";
import { DEFAULT_LANG, LANGS } from "@/content/registry";

// One 404 page answers every unknown path, so the language is read from the URL on the client;
// only the 404 strings of each language travel.
export function NotFound() {
  return (
    <ThemeProvider>
      <NotFoundByPath locales={LANGS} fallback={DEFAULT_LANG} messages={notFoundMessages} homeSuffix="/" />
    </ThemeProvider>
  );
}
