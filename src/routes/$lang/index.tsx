import { createFileRoute } from "@tanstack/react-router";
import { DocsLanding } from "@/components/landing/DocsLanding";
import { LANGS, SITE, toLang } from "@/content/registry";
import { seo } from "@/seo";
import { getLanding } from "@/server/docs";

/** The front page of one language: the catalogue and the copy arrive already in that language. */
export const Route = createFileRoute("/$lang/")({
  loader: ({ params }) => getLanding({ data: { lang: toLang(params.lang) } }),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params }) => {
    const lang = toLang(params.lang);
    return seo({
      lang,
      paths: Object.fromEntries(LANGS.map((l) => [l, `/${l}/`])) as Record<(typeof LANGS)[number], string>,
      title: SITE.name,
      documentTitle: `${SITE.name} — Minecraft plugin documentation`,
      description: SITE.description[lang],
      image: `/${lang}/og/index.png`,
    });
  },
  component: LandingPage,
});

function LandingPage() {
  const lang = toLang(Route.useParams().lang);
  return <DocsLanding lang={lang} data={Route.useLoaderData()} />;
}
