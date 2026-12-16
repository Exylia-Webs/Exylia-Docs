import { EXYLIA_APPS } from "@exylia-webs/ui";
import { LandingBrand, LandingFooter } from "@exylia-webs/ui/site";
import { SITE, type Lang } from "@/content/registry";
import { useDict } from "@/content/useDict";

// The hub's privacy policy covers this site too: it collects nothing beyond it.
const HUB_LEGAL = "https://hub.exylia.net";

export function Footer({ lang }: { lang: Lang; tinted?: boolean }) {
  const f = useDict().footer;
  return (
    <LandingFooter
      brand={<LandingBrand name="Exylia Docs" href={`/${lang}/`} />}
      blurb={f.blurb}
      links={[
        { href: SITE.discord, label: f.support },
        { href: SITE.store, label: f.store },
        { href: SITE.modrinth, label: "Modrinth" },
        { href: SITE.hub, label: "Exylia Hub" },
        { href: `${HUB_LEGAL}/${lang}/legal`, label: f.legal },
        { href: `${HUB_LEGAL}/${lang}/legal/privacy`, label: f.privacy },
      ]}
      services={{
        title: f.services,
        items: Object.values(EXYLIA_APPS).map((a) => ({ name: a.name.replace("Exylia ", ""), href: a.url, image: a.image })),
        all: { href: SITE.hub, label: f.allServices },
      }}
      legal={f.madeWith}
    />
  );
}
