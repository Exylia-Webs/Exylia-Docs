import { FrontFooter } from "@exylia-webs/ui/front";
import { LANGS, SITE, type Lang } from "@/content/registry";
import { useDict } from "@/content/useDict";
import { useSwitchLang } from "./Nav";

// The hub's privacy policy covers this site too: it collects nothing beyond it.
const HUB_LEGAL = "https://hub.exylia.net";

/** `store` links our shop: only outside plugin pages, which marketplace listings point at. */
export function Footer({ lang, note, store }: { lang: Lang; note?: string; store?: boolean }) {
  const d = useDict();
  return (
    <FrontFooter
      product="docs"
      links={[
        { href: SITE.discord, label: d.footer.support },
        ...(store ? [{ href: SITE.store, label: d.footer.store }] : []),
        { href: SITE.modrinth, label: "Modrinth" },
        { href: "/llms.txt", label: "llms.txt" },
      ]}
      terms={`${HUB_LEGAL}/${lang}/legal`}
      privacy={`${HUB_LEGAL}/${lang}/legal/privacy`}
      note={note}
      locales={LANGS}
      locale={lang}
      onLocale={useSwitchLang(lang)}
    />
  );
}
