import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { AppHueStyle, CookieConsent } from "@exylia-webs/ui";
import { pickMessages } from "@exylia-webs/ui/i18n";
import { uiMessages } from "@exylia-webs/ui/messages";
import { ogImageFor } from "@/lib/og";
import { notFound } from "next/navigation";
import { DEFAULT_LANG, LANGS, SITE, toLang, type Lang } from "@/content/registry";
import { HtmlLang } from "@/components/HtmlLang";

/** The `ui` strings the public pages' client components read (language menu, theme, search, copy buttons, toasts, states); the rest of the catalogue stays out of the HTML. */
const CLIENT_UI = ["language", "rail", "theme", "inputs", "copy", "display", "announcement", "toast", "emptyState", "errorState", "routeError", "notFound", "footer"] as const;

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const lang = toLang((await params).lang);
  const card = ogImageFor(lang);
  return {
    description: SITE.description[lang],
    alternates: {
      canonical: `/${lang}`,
      languages: { ...Object.fromEntries(LANGS.map((code) => [code, `/${code}`])), "x-default": `/${DEFAULT_LANG}` },
    },
    // Replaces the root's openGraph whole (metadata merges shallowly), so it carries everything.
    openGraph: { ...card.openGraph, title: SITE.name, description: SITE.description[lang], locale: lang === "es" ? "es_ES" : "en_US" },
    twitter: card.twitter,
  };
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!LANGS.includes(lang as Lang)) notFound();
  setRequestLocale(lang);

  return (
    <NextIntlClientProvider locale={lang} messages={{ ui: pickMessages(uiMessages[lang as Lang], CLIENT_UI) }} timeZone="UTC">
      <AppHueStyle product="docs" />
      <HtmlLang lang={lang as Lang} />
      {children}
      {/* The cookie statement is the hub's (the docs collect nothing beyond it). */}
      <CookieConsent gaId={process.env.NEXT_PUBLIC_GA_ID} clarityId={process.env.NEXT_PUBLIC_CLARITY_ID} />
    </NextIntlClientProvider>
  );
}
