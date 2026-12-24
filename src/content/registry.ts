/**
 * The documentation registry.
 *
 * Adding a plugin is two steps: describe it here, then drop the matching
 * `.mdx` files under `content/<id>/<lang>/`. Page titles and descriptions are
 * read from each file's frontmatter, never repeated in this file.
 */

export const LANGS = ["en", "es"] as const;
export type Lang = (typeof LANGS)[number];

/** English is the fallback everywhere: it is what an unknown locale gets. */
export const DEFAULT_LANG: Lang = "en";

export type Localized = Record<Lang, string>;

export type DocStatus = "stable" | "beta" | "soon";

/**
 * One page, in both languages.
 *
 * `id` is the stable identity across languages — it is what lets the language
 * toggle land on the same page instead of the index. The slugs are what the URL
 * and the file name read, and they differ on purpose: an English URL should not
 * say `introduccion`.
 */
export type DocRef = {
  id: string;
  slugs: Localized;
};

export type NavGroup = {
  label: Localized;
  pages: DocRef[];
};

export type Plugin = {
  id: string;
  name: string;
  tagline: Localized;
  summary: Localized;
  version: string;
  status: DocStatus;
  category: Localized;
  /** Minecraft versions the plugin targets. */
  minecraft: string;
  tags: Localized[];
  /**
   * Wide 2:1 key art, served from the plugin bucket. Every plugin declares one
   * even when the file is not uploaded yet: the banner components fall back to
   * the monogram on a load error, so a missing image degrades instead of
   * breaking the layout.
   */
  banner: string;
  /** BuiltByBit resource page. Absent for what is not sold on its own. */
  purchase?: string;
  /** GitHub releases of a free, open-source plugin; shown in place of `purchase`. */
  download?: string;
  /** Sidebar structure. Empty for plugins whose docs are not written yet. */
  nav: NavGroup[];
  /** Runs without ExyliaLib: its sidebar does not get the shared "Customise" group. */
  standalone?: boolean;
};

export const SITE = {
  name: "Exylia Docs",
  url: "https://docs.exylia.net",
  discord: "https://discord.exylia.net",
  hub: "https://hub.exylia.net",
  /** Every resource on BuiltByBit, where the licences are actually sold. */
  store: "https://builtbybit.com/creators/diground.202077/",
  /** Free plugins. */
  modrinth: "https://modrinth.com/user/ExyliaServices",
  description: {
    en: "Official documentation for Exylia's Minecraft plugins: installation guides, configuration reference, commands, permissions, placeholders and API.",
    es: "Documentación oficial de los plugins de Exylia: guías de instalación, configuración, comandos, permisos, placeholders y API.",
  } satisfies Localized,
} as const;

/** Shorthand for a page whose slug is the same string in both languages. */
function page(id: string, en: string, es: string): DocRef {
  return { id, slugs: { en, es } };
}

const FFA_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("arenas", "arenas", "arenas"),
      page("spawns", "spawns", "spawns"),
      page("kits", "kits", "kits"),
      page("rules", "rules", "reglas"),
      page("regeneration", "regeneration", "regeneracion"),
      page("combat", "combat", "combate"),
      page("killstreaks", "killstreaks", "killstreaks"),
      page("stats", "stats", "estadisticas"),
      page("scoreboard", "scoreboard", "scoreboard"),
      page("player-settings", "player-settings", "ajustes-jugador"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const CAPTURE_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("event-types", "event-types", "tipos-de-evento"),
      page("zones", "zones", "zonas"),
      page("rewards", "rewards", "recompensas"),
      page("scheduling", "scheduling", "programacion"),
      page("clans", "clans", "clanes"),
      page("stats", "stats", "estadisticas"),
      page("visuals", "visuals", "visuales"),
      page("webhooks", "webhooks", "webhooks"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const EVENTS_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("arenas", "arenas", "arenas"),
      page("event-types", "event-types", "tipos-de-evento"),
      page("teams-and-kits", "teams-and-kits", "equipos-y-kits"),
      page("rewards", "rewards", "recompensas"),
      page("inscriptions", "inscriptions", "inscripciones"),
      page("gauntlets", "gauntlets", "gauntlets"),
      page("network", "network", "red"),
    ],
  },
  {
    label: { en: "How it works", es: "Cómo funciona" },
    pages: [
      page("game-flow", "game-flow", "flujo-de-juego"),
      page("stats", "stats", "estadisticas"),
      page("visuals", "visuals", "visuales"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

/**
 * Server-owner guides for what ExyliaLib configures for every Exylia plugin at once. Written once in
 * `content/exylialib/` and shown in every plugin's sidebar (see `getNav`), so someone who bought
 * ExyliaFFA finds how to change its colours without knowing the library exists.
 */
export const SHARED_GROUP: NavGroup = {
  label: { en: "Customise (all Exylia plugins)", es: "Personalizar (todos los plugins Exylia)" },
  pages: [
    page("colours", "colours", "colores"),
    page("messages", "messages-and-languages", "mensajes-e-idiomas"),
    page("edit-menus", "edit-menus", "editar-menus"),
    page("economy-setup", "economy-setup", "configurar-economia"),
    page("database-setup", "database-setup", "configurar-base-de-datos"),
  ],
};
export const SHARED_PLUGIN = "exylialib";

const LIB_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("library-config", "library-config", "config-de-la-libreria"),
      page("server-versions", "server-versions", "versiones-de-servidor"),
      page("setup-wizard", "setup-wizard", "asistente-de-configuracion"),
      page("first-plugin", "first-plugin", "primer-plugin"),
    ],
  },
  SHARED_GROUP,
  {
    label: { en: "Foundations", es: "Fundamentos" },
    pages: [
      page("config", "configuration", "configuracion"),
      page("text", "text", "texto"),
      page("tasks", "tasks", "tareas"),
      page("database", "database", "base-de-datos"),
    ],
  },
  {
    label: { en: "Interfaces", es: "Interfaces" },
    pages: [
      page("menus", "menus", "menus"),
      page("screens", "screens", "pantallas"),
      page("screen-markup", "screen-markup", "marcado-de-pantallas"),
      page("hud", "hud", "hud"),
      page("items", "items", "items"),
      page("actions", "actions", "acciones"),
      page("input", "input-and-editors", "entrada-y-editores"),
      page("player-settings", "player-settings", "ajustes-de-jugador"),
      page("config-menus", "config-menus", "ajustes-en-el-juego"),
      page("overlays", "overlays", "overlays"),
      page("notices", "notices", "avisos"),
      page("chat", "chat", "chat"),
      page("discord-webhooks", "discord-webhooks", "webhooks-de-discord"),
      page("cosmetics", "cosmetics", "cosmeticos"),
    ],
  },
  {
    label: { en: "Visuals", es: "Visuales" },
    pages: [
      page("effects", "effects", "efectos"),
      page("sequences", "sequences", "secuencias"),
      page("displays", "displays-and-npcs", "displays-y-npcs"),
      page("holograms", "holograms", "hologramas"),
      page("ragdolls", "ragdolls", "ragdolls"),
      page("mobs-and-models", "mobs-and-models", "mobs-y-modelos"),
      page("display", "display", "pantalla"),
      page("in-world-and-utilities", "in-world-and-utilities", "pantallas-en-el-mundo-y-utilidades"),
    ],
  },
  {
    label: { en: "Gameplay", es: "Juego" },
    pages: [
      page("schedules", "schedules", "horarios"),
      page("regions", "regions", "regiones"),
      page("world", "world", "mundo"),
      page("replays", "replays", "repeticiones"),
      page("players", "players", "jugadores"),
      page("client-integration", "client-integration", "integracion-de-cliente"),
      page("rewards", "rewards", "recompensas"),
      page("crates-and-loot", "crates-and-loot", "cajas-y-loot"),
      page("economy", "economy", "economia"),
      page("minigame-modules", "minigame-modules", "minijuegos-y-red"),
      page("leaderboards", "leaderboards", "clasificaciones"),
      page("lobby-and-economy-tools", "lobby-and-economy-tools", "herramientas-de-lobby-y-economia"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("api", "api", "api"),
      page("modules", "modules", "modulos"),
      page("commands", "commands", "comandos"),
      page("web-editor", "web-editor", "editor-web"),
      page("faq", "faq", "faq"),
    ],
  },
];

function cosmeticNav(effectsEn: string, effectsEs: string): NavGroup[] {
  return [
    {
      label: { en: "Getting started", es: "Empezar" },
      pages: [
        page("introduction", "introduction", "introduccion"),
        page("installation", "installation", "instalacion"),
      ],
    },
    {
      label: { en: "Configuring", es: "Configurar" },
      pages: [page("effects", effectsEn, effectsEs)],
    },
    {
      label: { en: "Reference", es: "Referencia" },
      pages: [
        page("commands", "commands", "comandos"),
        page("placeholders", "placeholders", "placeholders"),
        page("faq", "faq", "faq"),
      ],
    },
  ];
}

const SHIELDS_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("designs", "designs", "disenos"),
      page("ranks", "ranks", "rangos"),
      page("community", "community", "comunidad"),
      page("crate", "crate", "caja"),
      page("3d-menus", "3d-menus", "menus-3d"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const PRACTICEBOT_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Configuring", es: "Configurar" },
    pages: [
      page("modes", "modes", "modos"),
      page("difficulty", "difficulty", "dificultad"),
      page("equipment", "equipment", "equipamiento"),
      page("menus", "menus", "menus"),
    ],
  },
  {
    label: { en: "Systems", es: "Sistemas" },
    pages: [
      page("behaviour", "behaviour", "comportamiento"),
      page("limits", "limits", "limites"),
      page("compatibility", "compatibility", "compatibilidad"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const CHATCOSMETICS_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "The catalogue", es: "El catálogo" },
    pages: [
      page("catalogue", "catalogue", "catalogo"),
      page("tags", "tags", "etiquetas"),
      page("colors", "colors", "colores"),
      page("fonts", "fonts", "fuentes"),
      page("animations", "animations", "animaciones"),
      page("custom", "custom", "personalizados"),
    ],
  },
  {
    label: { en: "Wearing them", es: "Llevarlos" },
    pages: [
      page("menus", "menus", "menus"),
      page("entitlements", "entitlements", "concesiones"),
      page("tokens", "tokens", "tokens"),
    ],
  },
  {
    label: { en: "Chat module", es: "Módulo de chat" },
    pages: [
      page("chat", "chat", "chat"),
      page("channels", "channels", "canales"),
      page("formats", "formats", "formatos"),
      page("filter", "filter", "filtro"),
      page("chat-features", "chat-features", "funciones-de-chat"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("integrations", "integrations", "integraciones"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const TOTEMTRAINER_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("arenas", "arenas", "arenas"),
      page("modes", "modes", "modos"),
      page("duels", "duels", "duelos"),
      page("grading", "grading", "calificacion"),
      page("stats", "stats", "estadisticas"),
      page("scoreboard", "scoreboard", "scoreboard"),
    ],
  },
  {
    label: { en: "How it works", es: "Cómo funciona" },
    pages: [
      page("training", "training", "entrenamiento"),
      page("compatibility", "compatibility", "compatibilidad"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const AIMTRAINER_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("arenas", "arenas", "arenas"),
      page("drills", "drills", "ejercicios"),
      page("settings", "settings", "ajustes"),
      page("duels", "duels", "duelos"),
      page("hud", "hud", "hud"),
      page("stats", "stats", "estadisticas"),
    ],
  },
  {
    label: { en: "How it works", es: "Cómo funciona" },
    pages: [
      page("training", "training", "entrenamiento"),
      page("scoring", "scoring", "puntuacion"),
      page("compatibility", "compatibility", "compatibilidad"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("menus", "menus", "menus"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const CLANS_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("modules", "modules", "modulos"),
      page("roles", "roles", "roles"),
      page("claims", "claims", "terrenos"),
      page("levels", "levels", "niveles"),
      page("dtr", "dtr", "dtr"),
      page("relations", "relations", "relaciones"),
      page("war-tools", "war-tools", "herramientas-de-guerra"),
      page("clan-wars", "clan-wars", "guerras-de-clanes"),
      page("recruitment", "recruitment", "reclutamiento"),
      page("chat-and-mail", "chat-and-mail", "chat-y-correo"),
      page("webhooks", "webhooks", "webhooks"),
      page("stats", "stats", "estadisticas"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("menus", "menus", "menus"),
      page("database", "database", "base-de-datos"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const ARMORSKIN_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("skins", "skins", "skins"),
      page("wardrobe", "wardrobe", "vestidor"),
      page("3d-wardrobe", "3d-wardrobe", "vestidor-3d"),
      page("animations", "animations", "animaciones"),
      page("effects", "effects", "efectos"),
      page("crate", "crate", "caja"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("configuration", "configuration", "configuracion"),
      page("placeholders", "placeholders", "placeholders"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const EMOTES_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("emotes", "emotes", "emotes"),
      page("duets", "duets", "duetos"),
      page("menu", "menu", "menu"),
      page("3d-selector", "3d-selector", "selector-3d"),
      page("crate", "crate", "caja"),
      page("showcases", "showcases", "showcases"),
    ],
  },
  {
    label: { en: "How it works", es: "Cómo funciona" },
    pages: [
      page("playing", "playing", "reproducir"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const ANALYTICS_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("linking", "linking", "vinculacion"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("dashboard", "dashboard", "panel"),
      page("audience", "audience", "audiencia"),
      page("players", "players", "jugadores"),
      page("servers", "servers", "servidores"),
      page("community", "community", "comunidad"),
      page("events", "events", "eventos"),
      page("revenue", "revenue", "ingresos"),
      page("analyst", "analyst", "analista"),
      page("economy", "economy", "economia"),
      page("integrations", "integrations", "integraciones"),
      page("remote-config", "remote-config", "configuracion-remota"),
      page("team", "team", "equipo"),
    ],
  },
  {
    label: { en: "How it works", es: "Cómo funciona" },
    pages: [
      page("data", "data", "datos"),
      page("privacy", "privacy", "privacidad"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

function effectsNav(extra: DocRef[] = []): NavGroup[] {
  return [
    {
      label: { en: "Getting started", es: "Empezar" },
      pages: [
        page("introduction", "introduction", "introduccion"),
        page("installation", "installation", "instalacion"),
        page("first-steps", "first-steps", "primeros-pasos"),
      ],
    },
    {
      label: { en: "Configuring", es: "Configurar" },
      pages: [
        page("effects", "effects", "efectos"),
        page("sequences", "sequences", "secuencias"),
        page("create-with-ai", "create-with-ai", "crear-con-ia"),
        page("modes-and-tokens", "modes-and-tokens", "modos-y-fichas"),
        page("menu", "menu", "menu"),
        ...extra,
      ],
    },
    {
      label: { en: "Reference", es: "Referencia" },
      pages: [
        page("commands", "commands", "comandos"),
        page("permissions", "permissions", "permisos"),
        page("configuration", "configuration", "configuracion"),
        page("placeholders", "placeholders", "placeholders"),
        page("api", "api", "api"),
        page("faq", "faq", "faq"),
      ],
    },
  ];
}

const KILLEFFECT_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("effects", "effects", "efectos"),
      page("modes-and-tokens", "modes-and-tokens", "modos-y-fichas"),
      page("menu", "menu", "menu"),
      page("3d-selector", "3d-selector", "selector-3d"),
      page("crate", "crate", "caja"),
      page("create-with-ai", "create-with-ai", "crear-con-ia"),
    ],
  },
  {
    label: { en: "How it works", es: "Cómo funciona" },
    pages: [page("sequences", "sequences", "secuencias")],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const HITEFFECT_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("effects", "effects", "efectos"),
      page("modes-and-tokens", "modes-and-tokens", "modos-y-fichas"),
      page("menu", "menu", "menu"),
      page("crate", "crate", "caja"),
      page("create-with-ai", "create-with-ai", "crear-con-ia"),
    ],
  },
  {
    label: { en: "How it works", es: "Cómo funciona" },
    pages: [page("sequences", "sequences", "secuencias")],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const ARROWS_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("effects", "effects", "efectos"),
      page("modes-and-tokens", "modes-and-tokens", "modos-y-fichas"),
      page("menu", "menu", "menu"),
      page("3d-selector", "3d-selector", "selector-3d"),
      page("crate", "crate", "caja"),
      page("create-with-ai", "create-with-ai", "crear-con-ia"),
    ],
  },
  {
    label: { en: "How it works", es: "Cómo funciona" },
    pages: [page("sequences", "sequences", "secuencias")],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const ARMORTRIMS_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("trims", "trims", "trims"),
      page("modes-and-items", "modes-and-items", "modos-y-objetos"),
      page("menu", "menu", "menu"),
      page("wardrobe", "wardrobe", "vestidor"),
      page("crate", "crate", "caja"),
      page("showcases", "showcases", "showcases"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("configuration", "configuration", "configuracion"),
      page("placeholders", "placeholders", "placeholders"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const CLASSES_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("classes", "classes", "clases"),
      page("abilities", "abilities", "habilidades"),
      page("passives", "passives", "pasivas"),
      page("weapons", "weapons", "armas"),
    ],
  },
  {
    label: { en: "How it works", es: "Cómo funciona" },
    pages: [page("energy", "energy", "energia")],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const PRACTICE_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("arenas", "arenas", "arenas"),
      page("clones", "clones", "clones"),
      page("extra-regions", "extra-regions", "regiones-extra"),
      page("kits", "kits", "kits"),
      page("kit-rules", "kit-rules", "reglas-de-kit"),
      page("special-conditions", "special-conditions", "condiciones-especiales"),
      page("kit-editor", "kit-editor", "editor-de-kits"),
      page("queue", "queue", "cola"),
      page("duels", "duels", "duelos"),
      page("parties", "parties", "parties"),
      page("bot-pvp", "bot-pvp", "pvp-contra-bots"),
      page("spectating", "spectating", "espectadores"),
      page("lobby", "lobby", "lobby"),
    ],
  },
  {
    label: { en: "How it works", es: "Cómo funciona" },
    pages: [
      page("elo", "elo", "elo"),
      page("seasons", "seasons", "temporadas"),
      page("stats", "stats", "estadisticas"),
      page("match-history", "match-history", "historial"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("scoreboards", "scoreboards", "scoreboards"),
      page("configuration", "configuration", "configuracion"),
      page("database", "database", "base-de-datos"),
      page("web-api", "web-api", "web-api"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const LINK_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("link-accounts", "link-accounts", "vincular-cuentas"),
      page("proxies-and-servers", "proxies-and-servers", "proxies-y-servidores"),
      page("requirements", "requirements", "requisitos"),
      page("rewards", "rewards", "recompensas"),
      page("import-discordsrv", "import-discordsrv", "importar-discordsrv"),
      page("updates", "updates", "actualizaciones"),
      page("translations", "translations", "traducciones"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const SANDBOX_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Configuring", es: "Configurar" },
    pages: [
      page("worlds", "worlds", "mundos"),
      page("kits", "kits", "kits"),
      page("kit-room", "kit-room", "sala-de-kits"),
      page("tp-regions", "tp-regions", "regiones-tp"),
    ],
  },
  {
    label: { en: "Systems", es: "Sistemas" },
    pages: [
      page("rtp-and-queue", "rtp-and-queue", "rtp-y-cola"),
      page("teleports", "teleports", "teletransportes"),
      page("admin-panel", "admin-panel", "panel-admin"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("menus", "menus", "menus"),
      page("database", "database", "base-de-datos"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const STAFF_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("staff-mode", "staff-mode", "modo-staff"),
      page("vanish", "vanish", "vanish"),
      page("freeze", "freeze", "freeze"),
      page("inspect", "inspect", "inspeccion"),
      page("teleport", "teleport", "teletransporte"),
      page("xray-vision", "xray-vision", "vision-xray"),
      page("staff-chat", "staff-chat", "chat-staff"),
      page("staff-list", "staff-list", "lista-staff"),
      page("reports", "reports", "reportes"),
      page("helpop", "helpop", "helpop"),
      page("punishments", "punishments", "sanciones"),
      page("mining", "mining", "mineria"),
      page("inventory-restore", "inventory-restore", "restaurar-inventario"),
      page("item-revocation", "item-revocation", "revocacion-de-objetos"),
      page("replays", "replays", "repeticiones"),
      page("reveal", "reveal", "revelar"),
      page("afk", "afk", "afk"),
      page("action-bar", "action-bar", "barra-de-accion"),
      page("staff-log", "staff-log", "registro-staff"),
      page("staff-admin", "staff-admin", "panel-admin"),
      page("two-factor", "two-factor", "doble-factor"),
      page("staff-web", "staff-web", "staff-web"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("languages", "languages", "idiomas"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const MINES_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("mines", "mines", "minas"),
      page("area", "area", "area"),
      page("classic-mines", "classic-mines", "minas-clasicas"),
      page("realistic-mines", "realistic-mines", "minas-realistas"),
      page("loot-and-effects", "loot-and-effects", "botin-y-efectos"),
      page("fortune", "fortune", "fortuna"),
      page("lucky-rewards", "lucky-rewards", "premios-de-suerte"),
      page("boosts", "boosts", "potenciadores"),
      page("holograms", "holograms", "hologramas"),
      page("players-menu", "players-menu", "menu-de-jugadores"),
      page("stats", "stats", "estadisticas"),
      page("migration", "migration", "migracion"),
    ],
  },
  {
    label: { en: "How it works", es: "Cómo funciona" },
    pages: [
      page("integrations", "integrations", "integraciones"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const PROXYUTILS_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("commands", "commands", "comandos"),
      page("punishments", "punishments", "sanciones"),
      page("login-bans", "login-bans", "baneos-al-entrar"),
      page("updates", "updates", "actualizaciones"),
      page("without-redis", "without-redis", "sin-redis"),
    ],
  },
  {
    label: { en: "How it works", es: "Cómo funciona" },
    pages: [
      page("modules", "modules", "modulos"),
      page("protocol", "protocol", "protocolo"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("permissions", "permissions", "permisos"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const DISPLAYS_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Holograms", es: "Hologramas" },
    pages: [
      page("holograms", "holograms", "hologramas"),
      page("line-tags", "line-tags", "etiquetas-de-linea"),
      page("pages", "pages", "paginas"),
      page("visibility", "visibility", "visibilidad"),
      page("leaderboards", "leaderboards", "clasificaciones"),
    ],
  },
  {
    label: { en: "NPCs", es: "NPCs" },
    pages: [page("npcs", "npcs", "npcs"), page("npc-models", "npc-models", "modelos-de-npc")],
  },
  {
    label: { en: "Shared", es: "Común" },
    pages: [
      page("interactions", "interactions", "interacciones"),
      page("fine-adjust", "fine-adjust", "ajuste-fino"),
      page("editing-files", "editing-files", "editar-archivos"),
      page("menus", "menus", "menus"),
      page("migration", "migration", "migracion"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("file-reference", "file-reference", "referencia-de-archivos"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const MARKET_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("auction-house", "auction-house", "casa-de-subastas"),
      page("auctions", "auctions", "subastas"),
      page("orders", "orders", "pedidos"),
      page("bazaar", "bazaar", "bazar"),
      page("trade", "trade", "intercambios"),
      page("shop", "shop", "tienda"),
      page("selling", "selling", "venta"),
      page("sell-wands", "sell-wands", "varitas-de-venta"),
    ],
  },
  {
    label: { en: "How it works", es: "Cómo funciona" },
    pages: [
      page("collect", "collect", "recoger"),
      page("prices", "prices", "precios"),
      page("administration", "administration", "administracion"),
      page("integrations", "integrations", "integraciones"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const CASINO_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("playing", "playing", "jugar"),
      page("games", "games", "juegos"),
      page("tables", "tables", "mesas"),
      page("live-stations", "live-stations", "estaciones-en-vivo"),
      page("bank", "bank", "banca"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const DUELS_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("dueling", "dueling", "duelos"),
      page("arenas-and-kits", "arenas-and-kits", "arenas-y-kits"),
      page("kit-rules", "kit-rules", "reglas-de-kit"),
      page("bets", "bets", "apuestas"),
      page("history", "history", "historial"),
      page("network", "network", "red"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const RANDOMKITS_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("playing", "playing", "jugar"),
      page("arenas", "arenas", "arenas"),
      page("kits", "kits", "kits"),
      page("progression", "progression", "progresion"),
      page("events-and-seasons", "events-and-seasons", "eventos-y-temporadas"),
      page("network", "network", "red"),
      page("web-editor-and-import", "web-editor-and-import", "editor-web-e-importacion"),
      page("kit-balance", "kit-balance", "balance-de-kits"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const MOBS_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("building-mobs", "building-mobs", "crear-mobs"),
      page("rewards", "rewards", "recompensas"),
      page("generators", "generators", "generadores"),
      page("models", "models", "modelos"),
      page("settings", "settings", "ajustes"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const REWARDS_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("rewards", "rewards", "recompensas"),
      page("calendar", "calendar", "calendario"),
      page("codes", "codes", "codigos"),
      page("afk-zones", "afk-zones", "zonas-afk"),
      page("votes", "votes", "votos"),
      page("referrals", "referrals", "referidos"),
      page("battle-pass", "battle-pass", "pase-de-batalla"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("network", "network", "red"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const TABLETOP_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("playing", "playing", "jugar"),
      page("games", "games", "juegos"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const COMBAT_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("combat-tag", "combat-tag", "etiqueta-de-combate"),
      page("logging-out", "logging-out", "desconexion"),
      page("restrictions", "restrictions", "restricciones"),
      page("protection", "protection", "proteccion"),
      page("cooldowns", "cooldowns", "cooldowns"),
      page("stats", "stats", "estadisticas"),
      page("kill-rewards", "kill-rewards", "recompensas"),
      page("bounties", "bounties", "recompensas-por-cabeza"),
      page("cross-server", "cross-server", "multiservidor"),
      page("integrations", "integrations", "integraciones"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const CRATES_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("crates", "crates", "cajas"),
      page("keys", "keys", "llaves"),
      page("rewards", "rewards", "recompensas"),
      page("openings", "openings", "aperturas"),
      page("animations", "animations", "animaciones"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const SPECIALS_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("items", "items", "items"),
      page("item-catalogue", "item-catalogue", "catalogo-de-items"),
      page("tools", "tools", "herramientas"),
      page("trackers", "trackers", "contadores"),
      page("cooldowns", "cooldowns", "cooldowns"),
      page("duels", "duels", "duelos"),
    ],
  },
  {
    label: { en: "How it works", es: "Cómo funciona" },
    pages: [
      page("actions", "actions", "acciones"),
      page("states", "states", "estados"),
      page("combat", "combat", "combate"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const PROTECTIONS_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("creating-protections", "creating-protections", "crear-protecciones"),
      page("people-and-access", "people-and-access", "personas-y-acceso"),
      page("menus", "menus", "menus"),
      page("land-tools", "land-tools", "herramientas"),
      page("warps", "warps", "warps"),
      page("raids", "raids", "asaltos"),
      page("economy", "economy", "economia"),
      page("administration", "administration", "administracion"),
      page("migration", "migration", "migracion"),
    ],
  },
  {
    label: { en: "How it works", es: "Cómo funciona" },
    pages: [
      page("backends", "backends", "backends"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const ECONOMY_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("currencies", "currencies", "monedas"),
      page("payments", "payments", "pagos"),
      page("banknotes", "banknotes", "billetes"),
      page("interest", "interest", "intereses"),
      page("leaderboards", "leaderboards", "clasificaciones"),
      page("vault", "vault", "vault"),
      page("migration", "migration", "migracion"),
    ],
  },
  {
    label: { en: "How it works", es: "Cómo funciona" },
    pages: [
      page("network", "network", "red"),
      page("ledger", "ledger", "registro"),
      page("integrations", "integrations", "integraciones"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const GRAVES_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("protection", "protection", "proteccion"),
      page("expiry", "expiry", "caducidad"),
      page("contents", "contents", "contenido"),
      page("teleport", "teleport", "teletransporte"),
      page("ranks", "ranks", "rangos"),
      page("menu", "menu", "menu"),
      page("staff", "staff", "staff"),
    ],
  },
  {
    label: { en: "How it works", es: "Cómo funciona" },
    pages: [
      page("graves", "graves", "tumbas"),
      page("network", "network", "red"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const PLAYERVAULTS_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("vaults", "vaults", "cofres"),
      page("restrictions", "restrictions", "restricciones"),
      page("names-and-search", "names-and-search", "nombres-y-busqueda"),
      page("purchases", "purchases", "compras"),
      page("staff", "staff", "staff"),
    ],
  },
  {
    label: { en: "How it works", es: "Cómo funciona" },
    pages: [
      page("network", "network", "red"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const KILLCAM_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("modes", "modes", "modos"),
      page("playback", "playback", "reproduccion"),
      page("who-gets-one", "who-gets-one", "quien-la-recibe"),
      page("compatibility", "compatibility", "compatibilidad"),
      page("messages", "messages", "mensajes"),
    ],
  },
  {
    label: { en: "How it works", es: "Cómo funciona" },
    pages: [page("killcam", "killcam", "killcam")],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("configuration", "configuration", "configuracion"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const LOBBY_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("modules", "modules", "modulos"),
      page("areas", "areas", "areas"),
      page("core", "core", "base"),
      page("hotbar-and-movement", "hotbar-and-movement", "hotbar-y-movimiento"),
      page("selector-and-hud", "selector-and-hud", "selector-y-hud"),
      page("gadgets", "gadgets", "gadgets"),
      page("parkour", "parkour", "parkour"),
      page("lobby-pvp", "lobby-pvp", "pvp-del-lobby"),
      page("migration", "migration", "migracion"),
      page("translations", "translations", "traducciones"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const JOURNEY_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("journeys", "journeys", "recorridos"),
      page("steps", "steps", "pasos"),
      page("guidance", "guidance", "guia"),
      page("dialogues", "dialogues", "dialogos"),
      page("focus-mode", "focus-mode", "modo-concentracion"),
      page("cinematics", "cinematics", "cinematicas"),
      page("directing", "directing", "dirigir"),
      page("editor", "editor", "editor"),
    ],
  },
  {
    label: { en: "How it works", es: "Cómo funciona" },
    pages: [
      page("analytics", "analytics", "analitica"),
      page("integrations", "integrations", "integraciones"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const SPAWNERS_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("spawners", "spawners", "spawners"),
      page("types-and-tiers", "types-and-tiers", "tipos-y-tiers"),
      page("storage-and-selling", "storage-and-selling", "almacen-y-venta"),
      page("upgrades-and-boosters", "upgrades-and-boosters", "mejoras-y-potenciadores"),
      page("corruption", "corruption", "corrupcion"),
      page("trust-and-protection", "trust-and-protection", "confianza-y-proteccion"),
      page("holograms-and-anti-esp", "holograms-and-anti-esp", "hologramas-y-anti-esp"),
    ],
  },
  {
    label: { en: "Server", es: "Servidor" },
    pages: [
      page("network", "network", "red"),
      page("administration", "administration", "administracion"),
      page("importing", "importing", "importar"),
      page("integrations", "integrations", "integraciones"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const CLICKER_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduction"),
      page("installation", "installation", "installation"),
      page("first-steps", "first-steps", "first-steps"),
    ],
  },
  {
    label: { en: "Gameplay", es: "Jugabilidad" },
    pages: [
      page("farming", "farming", "farming"),
      page("upgrades-tools-zones", "upgrades-tools-zones", "upgrades-tools-zones"),
      page("layouts", "layouts", "disenos-de-mapa"),
      page("rebirth-and-eras", "rebirth-and-eras", "rebirth-and-eras"),
      page("helpers", "helpers", "helpers"),
      page("enchants", "enchants", "enchants"),
      page("index-and-variants", "index-and-variants", "index-and-variants"),
      page("quests-and-story", "quests-and-story", "quests-and-story"),
      page("rewards", "rewards", "rewards"),
      page("tops-and-visitors", "tops-and-visitors", "tops-and-visitors"),
      page("shop-and-passes", "shop-and-passes", "shop-and-passes"),
    ],
  },
  {
    label: { en: "Admin", es: "Administración" },
    pages: [
      page("admin-panel", "admin-panel", "admin-panel"),
      page("balancing", "balancing", "balancing"),
      page("theme-files", "theme-files", "theme-files"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "commands"),
      page("permissions", "permissions", "permissions"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuration"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "troubleshooting"),
      page("faq", "faq", "faq"),
    ],
  },
];

const TYCOON_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Gameplay", es: "Jugabilidad" },
    pages: [
      page("the-loop", "the-loop", "la-fabrica"),
      page("build-modes", "build-modes", "modos-de-construccion"),
      page("rebirth-and-eras", "rebirth-and-eras", "renacimiento-y-eras"),
      page("retention", "retention", "racha-misiones-y-eventos"),
      page("social", "social", "visitas-y-coop"),
    ],
  },
  {
    label: { en: "Admin", es: "Administración" },
    pages: [
      page("admin-panel", "admin-panel", "panel-admin"),
      page("theme-files", "theme-files", "archivos-de-tema"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const STORE_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("gateways", "gateways", "pasarelas"),
      page("delivery", "delivery", "entregas"),
      page("refunds", "refunds", "reembolsos"),
      page("community", "community", "comunidad"),
      page("places", "places", "lugares"),
      page("compliance", "compliance", "cumplimiento"),
      page("imports", "imports", "importar"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const GENS_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("tiers", "tiers", "niveles"),
      page("world-modes", "world-modes", "modos-de-mundo"),
      page("resonance", "resonance", "resonancia"),
      page("overdrive", "overdrive", "overdrive"),
      page("events", "events", "eventos"),
      page("progression", "progression", "progresion"),
      page("social", "social", "social"),
      page("warzone", "warzone", "zona-de-guerra"),
      page("network", "network", "red"),
      page("integrations", "integrations", "integraciones"),
      page("imports", "imports", "importar"),
      page("admin-panel", "admin-panel", "panel-admin"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const MANHUNT_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
    ],
  },
  {
    label: { en: "Gameplay", es: "Jugabilidad" },
    pages: [
      page("how-hunts-work", "how-hunts-work", "como-es-una-caceria"),
      page("modes", "modes", "modos"),
      page("twists", "twists", "giros"),
      page("stats-and-rewards", "stats-and-rewards", "estadisticas-y-recompensas"),
      page("spectating-and-highlights", "spectating-and-highlights", "espectador-y-momentos"),
    ],
  },
  {
    label: { en: "Admin", es: "Administración" },
    pages: [
      page("network", "network", "red"),
      page("importing", "importing", "importar"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
    ],
  },
];

const PETS_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("eggs-and-incubators", "eggs-and-incubators", "huevos-e-incubadoras"),
      page("pets-and-levels", "pets-and-levels", "mascotas-y-niveles"),
      page("abilities-and-combat", "abilities-and-combat", "habilidades-combate-y-montura"),
      page("skins-and-hats", "skins-and-hats", "aspectos-y-sombreros"),
      page("menus", "menus", "menus"),
    ],
  },
  {
    label: { en: "Admin", es: "Administración" },
    pages: [
      page("admin-panel", "admin-panel", "panel-de-administracion"),
      page("custom-species", "custom-species", "especies-propias"),
      page("importing", "importing", "importar"),
      page("integrations", "integrations", "integraciones"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("configuration", "configuration", "configuracion"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "solucion-de-problemas"),
      page("faq", "faq", "preguntas-frecuentes"),
    ],
  },
];

const UHC_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Gameplay", es: "Jugabilidad" },
    pages: [
      page("how-matches-work", "how-matches-work", "como-es-una-partida"),
      page("modes", "modes", "modos"),
      page("scenarios", "scenarios", "escenarios"),
      page("zones", "zones", "zonas"),
      page("nether-and-meetup", "nether-and-meetup", "nether-y-meetup"),
      page("ranked-and-stats", "ranked-and-stats", "ranked-y-estadisticas"),
    ],
  },
  {
    label: { en: "Admin", es: "Administración" },
    pages: [
      page("admin-panel", "admin-panel", "panel-admin"),
      page("mode-files", "mode-files", "archivos-de-modo"),
      page("map-factory", "map-factory", "fabrica-de-mapas"),
      page("network", "network", "red"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const JOBS_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("jobs-and-actions", "jobs-and-actions", "trabajos-y-acciones"),
      page("levels-and-slots", "levels-and-slots", "niveles-y-ranuras"),
      page("perks-and-prestige", "perks-and-prestige", "mejoras-y-prestigio"),
      page("work-orders", "work-orders", "ordenes-de-trabajo"),
      page("economy-guard", "economy-guard", "guardia-economica"),
      page("anti-exploit", "anti-exploit", "anti-exploit"),
      page("editors", "editors", "editores"),
      page("migration", "migration", "migracion"),
      page("integrations", "integrations", "integraciones"),
      page("network", "network", "red"),
    ],
  },
  {
    label: { en: "How it works", es: "Cómo funciona" },
    pages: [page("payout", "payout", "pago")],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const ENCHANTS_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("obtaining", "obtaining", "obtener-encantamientos"),
      page("books", "books-and-applying", "libros-y-aplicar"),
      page("enchanter", "the-enchanter", "el-encantador"),
      page("power-budget", "power-budget", "presupuesto-de-poder"),
      page("presets-and-rules", "presets-and-rules", "presets-y-reglas"),
      page("custom-enchants", "custom-enchants", "encantamientos-propios"),
      page("set-bonuses", "set-bonuses", "bonus-de-conjunto"),
      page("balance", "balance-tools", "herramientas-de-balance"),
      page("import", "import", "importar"),
      page("player-settings", "player-settings", "ajustes-de-jugador"),
      page("integrations", "integrations", "integraciones"),
    ],
  },
  {
    label: { en: "How it works", es: "Cómo funciona" },
    pages: [page("rarities", "rarities", "rarezas")],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const SCREENS_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("screens", "screens", "pantallas"),
      page("examples", "examples", "ejemplos"),
      page("chest-menus", "chest-menus", "menus-de-cofre"),
      page("3d-menus", "3d-menus", "menus-3d"),
      page("opening-and-fallbacks", "opening-and-fallbacks", "apertura-y-alternativas"),
      page("actions-and-requirements", "actions-and-requirements", "acciones-y-requisitos"),
      page("styling", "styling", "estilo"),
      page("motion", "motion", "movimiento"),
      page("translations", "translations", "traducciones"),
      page("player-data", "player-data", "datos-del-jugador"),
      page("open-items", "open-items", "objetos-de-apertura"),
      page("hud", "hud", "hud"),
      page("importer", "importer", "importador"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

const WARZONE_NAV: NavGroup[] = [
  {
    label: { en: "Getting started", es: "Empezar" },
    pages: [
      page("introduction", "introduction", "introduccion"),
      page("installation", "installation", "instalacion"),
      page("first-steps", "first-steps", "primeros-pasos"),
    ],
  },
  {
    label: { en: "Guides", es: "Guías" },
    pages: [
      page("supply-drops", "supply-drops", "suministros"),
      page("power-ups", "power-ups", "power-ups"),
      page("loot-chests", "loot-chests", "cofres-de-botin"),
      page("regen-zones", "regen-zones", "zonas-de-regeneracion"),
      page("duel-rooms", "duel-rooms", "salas-de-duelo"),
      page("banned-items", "banned-items", "objetos-prohibidos"),
      page("region-flags", "region-flags", "flags-de-region"),
      page("integrations", "integrations", "integraciones"),
    ],
  },
  {
    label: { en: "Reference", es: "Referencia" },
    pages: [
      page("commands", "commands", "comandos"),
      page("permissions", "permissions", "permisos"),
      page("placeholders", "placeholders", "placeholders"),
      page("configuration", "configuration", "configuracion"),
      page("api", "api", "api"),
    ],
  },
  {
    label: { en: "Help", es: "Ayuda" },
    pages: [
      page("troubleshooting", "troubleshooting", "problemas-comunes"),
      page("faq", "faq", "faq"),
    ],
  },
];

export const plugins: Plugin[] = [
  {
    id: "exyliaffa",
    name: "ExyliaFFA",
    tagline: {
      en: "High-performance FFA system",
      es: "Sistema FFA de alto rendimiento",
    },
    summary: {
      en: "Unlimited arenas, multiple kits, permission-gated spawns, per-arena rules, schematic regeneration, persistent stats and a full admin panel.",
      es: "Arenas ilimitadas, kits múltiples, spawns con permisos, reglas por arena, regeneración con esquemáticos, estadísticas persistentes y panel de administración completo.",
    },
    version: "1.7.0",
    status: "stable",
    category: { en: "PvP and events", es: "PvP y eventos" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/ffa/ExyliaFFABanner.webp",
    purchase: "https://builtbybit.com/resources/exylia-ffa-core-ffa-kitpvp-system.95568/",
    tags: [
      { en: "Arenas", es: "Arenas" },
      { en: "Kits", es: "Kits" },
      { en: "Stats", es: "Estadísticas" },
      { en: "Folia", es: "Folia" },
    ],
    nav: FFA_NAV,
  },
  {
    id: "exyliapractice",
    name: "ExyliaPracticeCore",
    tagline: { en: "A whole practice server", es: "Un servidor de practice entero" },
    summary: {
      en: "Ranked matchmaking, duels, parties, a per-player kit editor, arenas that clone and regenerate themselves, nine ELO ranks and seasons — the largest plugin in the ecosystem.",
      es: "Matchmaking clasificatorio, duelos, parties, editor de kits por jugador, arenas que se clonan y regeneran solas, nueve rangos de ELO y temporadas: el plugin más grande del ecosistema.",
    },
    version: "1.6.0",
    status: "stable",
    category: { en: "Full game modes", es: "Modos completos" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/practice/ExyliaPracticeCoreBanner.webp",
    purchase: "https://builtbybit.com/resources/exylia-practicecore-ranked-duels.123130/",
    tags: [
      { en: "Queue", es: "Colas" },
      { en: "ELO", es: "ELO" },
      { en: "Parties", es: "Parties" },
      { en: "Folia", es: "Folia" },
    ],
    nav: PRACTICE_NAV,
  },
  {
    id: "exyliacapture",
    name: "ExyliaCapture",
    tagline: {
      en: "Zone-capture events, eight mechanics",
      es: "Eventos de captura de zona, ocho mecánicas",
    },
    summary: {
      en: "KOTH, point-scored KOTH, Conquest, Payload, Destroy The Core and Bounty, all created from in-game menus with a shared zone wand, schedules, rewards and clan support.",
      es: "KOTH, KOTH por puntos, Conquest, Payload, Destroy The Core y Bounty, todos creados desde menús in-game con selector de zona, horarios, recompensas y soporte de clanes.",
    },
    version: "1.5.0",
    status: "stable",
    category: { en: "PvP and events", es: "PvP y eventos" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/capture/ExyliaCaptureBanner.webp",
    purchase: "https://builtbybit.com/resources/exyliacapture-koth-conquest-dtc-more.105758/",
    tags: [
      { en: "KOTH", es: "KOTH" },
      { en: "Conquest", es: "Conquest" },
      { en: "Payload", es: "Payload" },
      { en: "Clans", es: "Clanes" },
    ],
    nav: CAPTURE_NAV,
  },
  {
    id: "exyliakilleffect",
    name: "ExyliaKillEffect",
    tagline: { en: "Kill effects drawn with display entities", es: "Efectos de muerte hechos con display entities" },
    summary: {
      en: "110 kill effects across five categories, each one a body choreographed joint by joint among real items and blocks, often with the killer and the crowd acting it out: chosen from a screen menu, won out of a crate, bought with currency or bound to a weapon with a token, and written as sequences a server owner can edit, plus killcam styles for ExyliaKillCam.",
      es: "110 efectos de muerte en cinco categorías, cada uno un cuerpo coreografiado articulación a articulación entre objetos y bloques reales, muchas veces con el asesino y el público actuándolo: elegidos desde un menú de pantalla, ganados en una caja, comprados con moneda o atados a un arma con una ficha, y escritos como secuencias que el dueño puede editar, más estilos de killcam para ExyliaKillCam.",
    },
    version: "1.11.0",
    status: "stable",
    category: { en: "Cosmetics", es: "Cosméticos" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/kill-effect/ExyliaKillEffectBanner.webp",
    purchase: "https://builtbybit.com/resources/exylia-killeffects-eula-friendly.79398/",
    tags: [
      { en: "Displays", es: "Displays" },
      { en: "Cosmetic", es: "Cosmético" },
      { en: "Folia", es: "Folia" },
    ],
    nav: KILLEFFECT_NAV,
  },
  {
    id: "exyliahiteffect",
    name: "ExyliaHitEffect",
    tagline: { en: "Hit effects drawn with display entities", es: "Efectos de golpe hechos con display entities" },
    summary: {
      en: "90 hit effects across six categories, played on the body of whoever was struck and written to a budget of six tenths of a second: chosen from an inventory menu or a 3D selector, won out of a crate, bought with currency or bound to a weapon with a token, with every feature a rank perk.",
      es: "90 efectos de golpe en seis categorías, lanzados sobre el cuerpo de quien recibe el impacto y escritos con un presupuesto de seis décimas de segundo: elegidos desde un menú de inventario o un selector 3D, ganados en una caja, comprados con moneda o atados a un arma con una ficha, con cada función como ventaja de rango.",
    },
    version: "1.7.0",
    status: "stable",
    category: { en: "Cosmetics", es: "Cosméticos" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/hit-effect/ExyliaHitEffectBanner.webp",
    purchase: "https://builtbybit.com/resources/exylia-hiteffect-eula-friendly.79413/",
    tags: [
      { en: "Displays", es: "Displays" },
      { en: "Combat", es: "Combate" },
      { en: "Folia", es: "Folia" },
    ],
    nav: HITEFFECT_NAV,
  },
  {
    id: "exyliaemotes",
    name: "ExyliaEmotes",
    tagline: { en: "Emotes performed by an animated body, filmed from outside", es: "Emotes hechos por un cuerpo animado, filmados desde fuera" },
    summary: {
      en: "107 emotes in five tabs, each one a body choreographed joint by joint that the player watches from a camera outside it: 85 that loop until stopped, two duets that meet in the middle, props built from blocks, picked from a screen menu, owned by permission or won out of a crate, looped in lobby showcases, and written in a file a server owner can edit in game.",
      es: "107 emotes en cinco pestañas, cada uno un cuerpo coreografiado articulación a articulación que el jugador mira desde una cámara fuera de él: 85 que se repiten hasta que se paran, dos duetos que se encuentran en el medio, atrezo hecho de bloques, elegidos en un menú de pantalla, conseguidos por permiso o ganados en una caja, repetidos en showcases de lobby, y escritos en un archivo que el dueño puede editar en el juego.",
    },
    version: "1.6.0",
    status: "stable",
    category: { en: "Cosmetics", es: "Cosméticos" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/emotes/ExyliaEmotesBanner.webp",
    tags: [
      { en: "Emotes", es: "Emotes" },
      { en: "Cosmetic", es: "Cosmético" },
      { en: "Folia", es: "Folia" },
    ],
    nav: EMOTES_NAV,
  },
  {
    id: "exyliaarmortrims",
    name: "ExyliaArmorTrims",
    tagline: { en: "Armour trims drawn with packets", es: "Trims de armadura dibujados con paquetes" },
    summary: {
      en: "Any pattern with any material, combined in a 3D wardrobe or a classic menu, won out of a crate, bought with currency or carried as a trim item, and drawn on the way to the client so the armour itself is never converted.",
      es: "Cualquier patrón con cualquier material, combinado en un vestidor 3D o en un menú clásico, ganado en una caja, comprado con moneda o llevado como objeto, y dibujado en el camino al cliente para que la armadura nunca se convierta.",
    },
    version: "1.6.0",
    status: "stable",
    category: { en: "Cosmetics", es: "Cosméticos" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/armor-trims/ExyliaArmorTrimsBanner.webp",
    purchase: "https://builtbybit.com/resources/exylia-armortrim-eula-friendly.79414/",
    tags: [
      { en: "Trims", es: "Trims" },
      { en: "Cosmetic", es: "Cosmético" },
      { en: "Folia", es: "Folia" },
    ],
    nav: ARMORTRIMS_NAV,
  },
  {
    id: "exyliaarmorskin",
    name: "ExyliaArmorSkin",
    tagline: { en: "Armour skins that never touch the item", es: "Skins de armadura que nunca tocan el objeto" },
    summary: {
      en: "Forty animated colour-and-trim skins worn over any armour piece, chosen from an inventory or 3D wardrobe that tries them on your own body, won out of a crate, bought with currency or carried as an item, and drawn on the way to the client with packets: enchantments, attributes, durability and plugin data stay exactly as they were.",
      es: "Cuarenta skins animadas de color y trim que se llevan sobre cualquier pieza de armadura, elegidas en un vestidor de inventario o en uno 3D que te las prueba sobre tu propio cuerpo, ganadas en una caja, compradas con moneda o llevadas como objeto, y dibujadas en el camino al cliente con paquetes: encantamientos, atributos, durabilidad y datos de otros plugins quedan intactos.",
    },
    version: "1.5.0",
    status: "stable",
    category: { en: "Cosmetics", es: "Cosméticos" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/armor-skin/ExyliaArmorSkinBanner.webp",
    purchase: "https://builtbybit.com/resources/exylia-armorskin-eula-friendly.123499/",
    tags: [
      { en: "Skins", es: "Skins" },
      { en: "Cosmetic", es: "Cosmético" },
      { en: "Packets", es: "Paquetes" },
      { en: "Folia", es: "Folia" },
    ],
    nav: ARMORSKIN_NAV,
  },
  {
    id: "exyliaarrows",
    name: "ExyliaArrows",
    tagline: { en: "Arrow effects drawn with display entities", es: "Efectos de flecha hechos con display entities" },
    summary: {
      en: "120 projectile effects across six categories, each one three moments — launch, trail and impact — drawn with real blocks and items: chosen from a classic or 3D menu, or bound to a bow with a token.",
      es: "120 efectos de proyectil en seis categorías, cada uno con tres momentos — lanzamiento, estela e impacto — dibujados con bloques y objetos reales: elegidos desde un menú clásico o 3D, o atados a un arco con una ficha.",
    },
    version: "1.8.0",
    status: "stable",
    category: { en: "Cosmetics", es: "Cosméticos" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/arrows/ExyliaArrowsBanner.webp",
    purchase: "https://builtbybit.com/resources/exylia-arrows-eula-friendly.99752/",
    tags: [
      { en: "Displays", es: "Displays" },
      { en: "Projectiles", es: "Proyectiles" },
      { en: "Folia", es: "Folia" },
    ],
    nav: ARROWS_NAV,
  },
  {
    id: "exyliashields",
    name: "ExyliaShields",
    tagline: { en: "A shield design editor in a menu", es: "Un editor de escudos en un menú" },
    summary: {
      en: "43 patterns and 16 colours layered into custom shield designs, in a screen or inventory editor that recolours any layer, saved in numbered slots, unlocked by permission, a crate or currency, with per-rank slots, layers and features, and shareable through a community library.",
      es: "43 patrones y 16 colores en capas para diseñar escudos, en un editor de pantalla o de inventario que repinta cualquier capa, guardados en ranuras numeradas, desbloqueados por permiso, caja o moneda, con ranuras, capas y funciones por rango, y compartibles en una biblioteca comunitaria.",
    },
    version: "1.7.0",
    status: "stable",
    category: { en: "Survival and worlds", es: "Supervivencia y mundos" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/shields/ExyliaShieldsBanner.webp",
    purchase: "https://builtbybit.com/resources/exylia-shields-eula-friendly.99717/",
    tags: [
      { en: "Shields", es: "Escudos" },
      { en: "Editor", es: "Editor" },
      { en: "Folia", es: "Folia" },
    ],
    nav: SHIELDS_NAV,
  },
  {
    id: "exyliachatcosmetics",
    name: "ExyliaChatCosmetics",
    tagline: { en: "Chat cosmetics, and the chat itself", es: "Cosméticos de chat, y el chat mismo" },
    summary: {
      en: "Tags, nick, rank, chat and shadow colours, fonts and modifiers a player wears from a menu, custom tags and colours they mix themselves, grants that expire, loadouts — and a full chat module underneath: channels, formats, a bilingual filter, mentions, emojis, item renders, whispers and an announcer.",
      es: "Etiquetas, colores de nick, de rango, de chat y de sombra, fuentes y modificadores que el jugador se pone desde un menú, etiquetas y colores que se mezcla él mismo, concesiones que caducan, loadouts — y debajo un módulo de chat completo: canales, formatos, un filtro bilingüe, menciones, emojis, ítems mostrados, susurros y un anunciador.",
    },
    version: "1.4.0",
    status: "stable",
    category: { en: "Cosmetics", es: "Cosméticos" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/chat-cosmetics/ExyliaChatCosmeticsBanner.webp",
    tags: [
      { en: "Chat", es: "Chat" },
      { en: "Cosmetics", es: "Cosméticos" },
      { en: "Filter", es: "Filtro" },
      { en: "Channels", es: "Canales" },
      { en: "Folia", es: "Folia" },
    ],
    nav: CHATCOSMETICS_NAV,
  },
  {
    id: "exyliaclans",
    name: "ExyliaClans",
    tagline: { en: "Clans, territory and raiding", es: "Clanes, territorio y raideo" },
    summary: {
      en: "Per-clan ranks written by the players themselves, a bank, rectangular land claims, deaths till raidable, levels, alliances and rivalries, a recruitment board in both directions, a clan mailbox, and an importer from eight other clan, faction and town plugins.",
      es: "Rangos que cada clan escribe por su cuenta, banco, terrenos rectangulares, deaths till raidable, niveles, alianzas y rivalidades, un tabl\u00f3n de reclutamiento en los dos sentidos, un buz\u00f3n de clan y un importador desde ocho plugins de clanes, facciones y pueblos.",
    },
    version: "1.6.0",
    status: "stable",
    category: { en: "Survival and worlds", es: "Supervivencia y mundos" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/clans/ExyliaClansBanner.webp",
    purchase: "https://builtbybit.com/resources/exylia-clans.123502/",
    tags: [
      { en: "Clans", es: "Clanes" },
      { en: "Claims", es: "Terrenos" },
      { en: "DTR", es: "DTR" },
      { en: "Folia", es: "Folia" },
    ],
    nav: CLANS_NAV,
  },
  {
    id: "exyliaclasses",
    name: "ExyliaClasses",
    tagline: { en: "HCF classes worn, not chosen", es: "Clases HCF que se visten, no se eligen" },
    summary: {
      en: "Six editable classes entered by wearing an armour set: passive effects, conditional passives, right-click abilities, hold effects, an energy resource, and arrow marks or backstabs \u2014 all of it written in YAML files you can add to.",
      es: "Seis clases editables en las que se entra vistiendo una armadura: efectos pasivos, pasivas condicionales, habilidades de clic derecho, efectos al sostener, un recurso de energ\u00eda y marcas de flecha o apu\u00f1alamientos, todo escrito en archivos YAML a los que puedes a\u00f1adir m\u00e1s.",
    },
    version: "1.9.0",
    status: "stable",
    category: { en: "Survival and worlds", es: "Supervivencia y mundos" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/classes/ExyliaClassesBanner.webp",
    purchase: "https://builtbybit.com/resources/exylia-classes-modern-hcf-classes-pvp.81542/",
    tags: [
      { en: "Classes", es: "Clases" },
      { en: "HCF", es: "HCF" },
      { en: "Abilities", es: "Habilidades" },
      { en: "Folia", es: "Folia" },
    ],
    nav: CLASSES_NAV,
  },
  {
    id: "exyliaevents",
    name: "ExyliaEvents",
    tagline: { en: "Fifty-four minigames in one plugin", es: "Cincuenta y cuatro minijuegos en un plugin" },
    summary: {
      en: "TNT Tag, Spleef, OITC, CS:GO, Capture the Flag, Murder Mystery, Zombie Horde and forty-six more, each with its own arena, settings, kits, rewards and scoreboard, run from in-game menus \u2014 and gauntlets that chain them into one series.",
      es: "TNT Tag, Spleef, OITC, CS:GO, Capture the Flag, Murder Mystery, Zombie Horde y cuarenta y seis m\u00e1s, cada uno con su arena, ajustes, kits, recompensas y scoreboard, todo desde men\u00fas in-game \u2014 m\u00e1s gauntlets que los encadenan en una serie.",
    },
    version: "1.13.0",
    status: "stable",
    category: { en: "PvP and events", es: "PvP y eventos" },
    minecraft: "1.21.1+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/events/ExyliaEventsBanner.webp",
    purchase: "https://builtbybit.com/resources/exylia-events-core-22-minigames.95715/",
    tags: [
      { en: "Minigames", es: "Minijuegos" },
      { en: "Teams", es: "Equipos" },
      { en: "Arenas", es: "Arenas" },
      { en: "Folia", es: "Folia" },
    ],
    nav: EVENTS_NAV,
  },
  {
    id: "exyliamines",
    name: "ExyliaMines",
    tagline: { en: "Mines that come back, built in game", es: "Minas que vuelven, construidas en el juego" },
    summary: {
      en: "Classic mines refilled from a weighted composition and realistic mines whose blocks grow back one by one, all built from a menu, with custom loot, lucky rewards, timed boosts, Fortune rules, holograms and statistics.",
      es: "Minas clásicas que se rellenan desde una composición ponderada y minas realistas cuyos bloques vuelven a crecer uno a uno, todo montado desde un menú, con botín propio, premios de suerte, potenciadores temporales, reglas de Fortuna, hologramas y estadísticas.",
    },
    version: "1.9.0",
    status: "stable",
    category: { en: "Survival and worlds", es: "Supervivencia y mundos" },
    minecraft: "1.21+",
    purchase: "https://builtbybit.com/resources/exylia-mines.129495/",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/mines/ExyliaMinesBanner.webp",
    tags: [
      { en: "Mines", es: "Minas" },
      { en: "Boosts", es: "Potenciadores" },
      { en: "Regeneration", es: "Regeneración" },
      { en: "Folia", es: "Folia" },
    ],
    nav: MINES_NAV,
  },
  {
    id: "exyliaprotections",
    name: "ExyliaProtections",
    tagline: { en: "Land protection run from menus", es: "Protección de terreno desde menús" },
    summary: {
      en: "Land protected with a core block or a two-corner selection, shared through roles, clans and per-player overrides, with raids on the core, a bank, upkeep and rent, subregions, upgrades, perks and public warps, on an internal index or mirrored into WorldGuard.",
      es: "Terreno protegido con un bloque núcleo o una selección de dos esquinas, compartido con roles, clanes y permisos por jugador, con asaltos al núcleo, banco, mantenimiento y alquiler, subregiones, mejoras, ventajas y warps públicos, sobre un índice interno o reflejado en WorldGuard.",
    },
    version: "1.2.0",
    status: "stable",
    category: { en: "Survival and worlds", es: "Supervivencia y mundos" },
    minecraft: "1.21+",
    purchase: "https://builtbybit.com/resources/exylia-protections.129494/",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/protections/ExyliaProtectionsBanner.webp",
    tags: [
      { en: "Protections", es: "Protecciones" },
      { en: "Raids", es: "Asaltos" },
      { en: "WorldGuard", es: "WorldGuard" },
      { en: "Folia", es: "Folia" },
    ],
    nav: PROTECTIONS_NAV,
  },
  {
    id: "exyliaspecials",
    name: "ExyliaSpecials",
    tagline: { en: "Special items, tools, combat tag and duels", es: "Ítems especiales, herramientas, combate y duelos" },
    summary: {
      en: "Special items built from YAML: abilities written in a 37-step action language, fifteen tool behaviours, limits by uses or time, cooldowns and region rules, with 70 items included and every number editable in game. Plus stat trackers, a built-in combat tag with logout NPCs and a safe-zone barrier (or DeluxeCombat, CelestCombat, PvPManager), cooldowns for vanilla items, and 1v1 duel arenas played on copies.",
      es: "Ítems especiales hechos en YAML: habilidades escritas en un lenguaje de 37 acciones, quince comportamientos de herramienta, límites por usos o tiempo, cooldowns y reglas por región, con 70 ítems incluidos y cada número editable en el juego. Además contadores de estadísticas, un sistema de combate propio con NPCs de desconexión y una barrera en las zonas seguras (o DeluxeCombat, CelestCombat, PvPManager), cooldowns para ítems vanilla y arenas de duelos 1v1 jugadas en copias.",
    },
    version: "4.3.0",
    status: "stable",
    category: { en: "Survival and worlds", es: "Supervivencia y mundos" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/specials/ExyliaSpecialsBanner.webp",
    purchase: "https://builtbybit.com/resources/exyliaspecials.49406/",
    tags: [
      { en: "Items", es: "Ítems" },
      { en: "PvP", es: "PvP" },
      { en: "Tools", es: "Herramientas" },
      { en: "Combat", es: "Combate" },
      { en: "Folia", es: "Folia" },
    ],
    nav: SPECIALS_NAV,
  },
  {
    id: "exyliacrates",
    name: "ExyliaCrates",
    tagline: { en: "Crates opened with keys, animated over the block", es: "Cajas que se abren con llaves, animadas sobre el bloque" },
    summary: {
      en: "Crates built and edited in game and placed on any block, opened with key items or a key balance shared across a network, priced in any mix of keys and money, with weighted rewards whose rarity follows their real odds, a guarantee after so many openings, twelve opening animations everybody nearby watches, bulk openings with per-rank limits, per-crate and per-feature permissions, a history and server-wide announcements.",
      es: "Cajas creadas y editadas dentro del juego y colocadas en cualquier bloque, que se abren con ítems de llave o con un saldo de llaves compartido en toda la red, con un precio de cualquier mezcla de llaves y dinero, recompensas con peso cuya rareza sigue a sus probabilidades reales, una garantía tras tantas aperturas, doce animaciones de apertura que ven todos los que están cerca, aperturas múltiples con límites por rango, permisos por caja y por función, un historial y anuncios a todo el servidor.",
    },
    version: "1.3.0",
    status: "stable",
    category: { en: "Economy and rewards", es: "Economía y premios" },
    minecraft: "1.21.1+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/crates/ExyliaCratesBanner.webp",
    purchase: "https://builtbybit.com/resources/exyliacrates.132054/",
    tags: [
      { en: "Crates", es: "Cajas" },
      { en: "Animations", es: "Animaciones" },
      { en: "Network", es: "Red" },
      { en: "Folia", es: "Folia" },
    ],
    nav: CRATES_NAV,
  },
  {
    id: "exyliacasino",
    name: "ExyliaCasino",
    tagline: { en: "Nineteen casino games against the house, played on screen", es: "Diecinueve juegos de casino contra la casa, jugados en pantalla" },
    summary: {
      en: "Nineteen games against the house, from Mines and Crash to Blackjack, Sic Bo and live roulette, played in the server's currencies on full-screen tables, with placed tables, live stations, a house bank, per-game permissions, each game's RTP shown and every stake held by an escrow that survives a restart.",
      es: "Diecinueve juegos contra la casa, de Mines y Crash a Blackjack, Sic Bo y ruleta en vivo, jugados con las monedas del servidor en mesas a pantalla completa, con mesas colocadas, estaciones en vivo, banco de la casa, permisos por juego, el RTP de cada juego a la vista y cada apuesta retenida por un depósito que sobrevive a un reinicio.",
    },
    version: "1.0.0",
    status: "beta",
    category: { en: "Economy and rewards", es: "Economía y premios" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/casino/ExyliaCasinoBanner.webp",
    tags: [
      { en: "Casino", es: "Casino" },
      { en: "Minigames", es: "Minijuegos" },
      { en: "Economy", es: "Economía" },
      { en: "Folia", es: "Folia" },
    ],
    nav: CASINO_NAV,
  },
  {
    id: "exyliatabletop",
    name: "ExyliaTabletop",
    tagline: { en: "Twenty-two board, card and dice games played player against player", es: "Veintidós juegos de tablero, cartas y dados entre jugadores" },
    summary: {
      en: "Tic-tac-toe, four in a row, gomoku, reversi, checkers, chess, dots and boxes, battleship, memory, ludo, pick a card, high card, twenty-one, poker, truco, escoba, liar's dice, dice duel, generala, rock paper scissors, reflexes and hot potato, played player against player on 3D boards drawn in front of each player where they stand or at tables set down in the world that bystanders can watch, from open tables in a live lobby announced to the server or invitations to one or several players, for a stake in the server's currencies held by an escrow that survives a restart, with the winner taking the pot less a configurable server fee, per-game records and a public API.",
      es: "Tres en raya, cuatro en línea, gomoku, reversi, damas, ajedrez, puntos y cajas, hundir la flota, memoria, ludo, pick a card, carta alta, veintiuno, póker, truco, escoba, dados del mentiroso, duelo de dados, generala, piedra papel tijera, reflejos y patata caliente, jugados jugador contra jugador en tableros 3D dibujados delante de cada jugador allí donde está o en mesas colocadas en el mundo que los demás pueden mirar, desde mesas abiertas en un lobby en directo anunciadas al servidor o invitaciones a uno o varios jugadores, por un importe en las monedas del servidor retenido por un depósito que sobrevive a un reinicio, con el ganador llevándose el bote menos una comisión del servidor configurable, historial por juego y una API pública.",
    },
    version: "1.2.0",
    status: "beta",
    category: { en: "Economy and rewards", es: "Economía y premios" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/tabletop/ExyliaTabletopBanner.webp",
    purchase: "https://builtbybit.com/resources/exylia-tabletop-18-board-card-duels.134403/",
    tags: [
      { en: "Minigames", es: "Minijuegos" },
      { en: "Duels", es: "Duelos" },
      { en: "Economy", es: "Economía" },
      { en: "Folia", es: "Folia" },
    ],
    nav: TABLETOP_NAV,
  },
  {
    id: "exyliaduels",
    name: "ExyliaDuels",
    tagline: { en: "Survival 1v1 duels with stakes paid exactly once", es: "Duelos 1v1 de survival con apuestas pagadas exactamente una vez" },
    summary: {
      en: "Survival 1v1 duels started with /duel and set up on one screen, fought with the players' own inventory (kept or at risk), a server kit or another plugin's kit such as the RandomKits Random kit, each kit with its own arena flags and rules (start state, combat, hits to win, fall depth, best-of rounds), in arenas that save, copy and regenerate themselves, with money bets taxed as a sink and item bets in a two-player trade window held by an escrow that survives crashes, quits and restarts, per-rank options, cooldowns, bet limits and tax, an end-of-duel inventory view and rematch, match history and replays, spectators, records and leaderboards, and kit duels across a network on an arena server.",
      es: "Duelos 1v1 de survival que se inician con /duel y se configuran en una sola pantalla, con el inventario propio de los jugadores (sin riesgo o a riesgo), un kit del servidor o el kit de otro plugin como el kit aleatorio de RandomKits, cada kit con sus propias flags de arena y reglas (estado inicial, combate, golpes para ganar, profundidad de caída, rondas al mejor de N), en arenas que se guardan, se copian y se regeneran solas, con apuestas de dinero con impuesto como sumidero y apuestas de objetos en una ventana de intercambio entre los dos retenidas por un depósito que sobrevive a crashes, desconexiones y reinicios, opciones, esperas, límites de apuesta e impuesto por rango, una vista del inventario al final del duelo y revancha, historial de duelos y repeticiones, espectadores, estadísticas y clasificaciones, y duelos con kit en red en un servidor de arenas.",
    },
    version: "1.3.0",
    purchase: "https://builtbybit.com/resources/exylia-duels.134726/",
    status: "stable",
    category: { en: "PvP and events", es: "PvP y eventos" },
    minecraft: "1.21.1+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/duels/ExyliaDuelsBanner.webp",
    tags: [
      { en: "Duels", es: "Duelos" },
      { en: "Arenas", es: "Arenas" },
      { en: "Network", es: "Red" },
      { en: "Folia", es: "Folia" },
    ],
    nav: DUELS_NAV,
  },
  {
    id: "exyliarandomkits",
    name: "ExyliaRandomKitsCore",
    tagline: { en: "Drop-in PvP arenas where every life rolls new gear", es: "Arenas PvP listas para usar donde cada vida tira equipo nuevo" },
    summary: {
      en: "Drop-in PvP arenas where every life rolls its items piece by piece from one item pool by rarity, random or draft arenas with rerolls and saved hotbar layouts, streaks that raise the gear, levels, prestige, upgrades, perks and missions, events and seasons, servers of a network run as one pool, a Random kit in ExyliaDuels and the web editor.",
      es: "Arenas PvP listas para usar donde cada vida tira sus objetos pieza a pieza de un único conjunto por rareza, arenas aleatorias o de draft con rerolls y distribuciones de la barra guardadas, rachas que mejoran el equipo, niveles, prestigio, mejoras, perks y misiones, eventos y temporadas, servidores de una red funcionando como uno solo, un kit aleatorio en ExyliaDuels y el editor web.",
    },
    version: "1.1.0",
    purchase: "https://builtbybit.com/resources/exylia-randomkitscore.134730/",
    status: "beta",
    category: { en: "Full game modes", es: "Modos completos" },
    minecraft: "1.21.4+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/randomkits/ExyliaRandomKitsBanner.webp",
    tags: [
      { en: "PvP", es: "PvP" },
      { en: "Kits", es: "Kits" },
      { en: "Network", es: "Red" },
      { en: "Folia", es: "Folia" },
    ],
    nav: RANDOMKITS_NAV,
  },
  {
    id: "exyliamobs",
    name: "ExyliaMobs",
    tagline: { en: "Custom mobs built in game, and the areas that keep them alive", es: "Mobs personalizados creados en el juego, y las zonas que los mantienen vivos" },
    summary: {
      en: "Custom mobs built entirely in game — name, type, equipment, attributes, flags, effects, staged skills from a library, fight phases, looks, reactions and Blockbench models worn without a resource pack — with ten reward lists from the top damager to the death loot, boosters and a queue for absent players, generators that spawn waves in an area while players are near, templates shared across a network, and a shared store other plugins such as ExyliaRewards spawn them from.",
      es: "Mobs personalizados creados por completo en el juego — nombre, tipo, equipo, atributos, flags, efectos, habilidades escenificadas de una biblioteca, fases de combate, aspecto, reacciones y modelos de Blockbench sin resource pack — con diez listas de recompensas desde el que más daño hizo hasta el botín de muerte, potenciadores y una cola para jugadores ausentes, generadores que lanzan oleadas en una zona mientras hay jugadores cerca, plantillas compartidas en toda una red, y un almacén compartido desde el que otros plugins como ExyliaRewards las generan.",
    },
    version: "1.0.0",
    status: "beta",
    category: { en: "Survival and worlds", es: "Supervivencia y mundos" },
    minecraft: "1.21.4+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/mobs/ExyliaMobsBanner.webp",
    tags: [
      { en: "Mobs", es: "Mobs" },
      { en: "Displays", es: "Displays" },
      { en: "Network", es: "Red" },
      { en: "Folia", es: "Folia" },
    ],
    nav: MOBS_NAV,
  },
  {
    id: "exyliarewards",
    name: "ExyliaRewards",
    tagline: { en: "Rewards players come back for, built in game", es: "Recompensas por las que los jugadores vuelven, creadas en el juego" },
    summary: {
      en: "Daily, weekly and monthly rewards with streaks and streak freezes, timed, one-time, playtime and condition rewards, login calendars with paid catch-up, /redeem codes, AFK zones that pay more the longer players stay, NuVotifier votes with daily streaks and a network vote party that can send an ExyliaMobs piñata, and referrals paid once the new player settles in, all built and edited in game and stored in one database so every reward is paid once across the network.",
      es: "Recompensas diarias, semanales y mensuales con rachas y congelaciones de racha, recompensas con espera, de una vez, de tiempo de juego y de condición, calendarios de conexión con recuperación pagada, códigos de /redeem, zonas AFK que pagan más cuanto más se quedan los jugadores, votos de NuVotifier con rachas diarias y una fiesta de votos de red que puede enviar una piñata de ExyliaMobs, y referidos que se pagan cuando el jugador nuevo se asienta, todo creado y editado en el juego y guardado en una base de datos para que cada recompensa se pague una vez en toda la red.",
    },
    version: "1.1.0",
    purchase: "https://builtbybit.com/resources/exylia-rewards.134729/",
    status: "beta",
    category: { en: "Survival and worlds", es: "Supervivencia y mundos" },
    minecraft: "1.21.4+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/rewards/ExyliaRewardsBanner.webp",
    tags: [
      { en: "Rewards", es: "Recompensas" },
      { en: "Economy", es: "Economía" },
      { en: "Network", es: "Red" },
      { en: "Folia", es: "Folia" },
    ],
    nav: REWARDS_NAV,
  },
  {
    id: "exyliacombat",
    name: "ExyliaCombat",
    tagline: { en: "A combat tag and the PvP server built round it", es: "Un combat tag y el servidor de PvP construido a su alrededor" },
    summary: {
      en: "A combat tag decided by itself or by DeluxeCombat, CelestCombat or PvPManager, with logout punishment and logout NPCs, every restriction a tagged player needs, a PvP barrier at the edge of WorldGuard, Lands, GriefPrevention, Towny and SuperiorSkyblock2 safe zones, vanilla item cooldowns per world and region, a PvP switch, newbie, respawn and loot protection, stats and leaderboards, anti kill-farming, kill rewards, streaks and bounties, death messages, nametags and a tag that follows players across a proxy, in nineteen modules that switch on and off on their own.",
      es: "Un combat tag que decide él mismo o DeluxeCombat, CelestCombat o PvPManager, con castigo y NPCs por desconexión, todas las restricciones que necesita un jugador en combate, una barrera PvP en el borde de las zonas seguras de WorldGuard, Lands, GriefPrevention, Towny y SuperiorSkyblock2, cooldowns de ítems por mundo y región, un interruptor de PvP, protección de novatos, al reaparecer y del botín, estadísticas y clasificaciones, anti farmeo de kills, recompensas, rachas y recompensas por cabeza, mensajes de muerte, nametags y un combate que sigue al jugador por todo un proxy, en diecinueve módulos que se activan por separado.",
    },
    version: "1.3.0",
    purchase: "https://builtbybit.com/resources/exylia-combat.134727/",
    status: "stable",
    category: { en: "Survival and worlds", es: "Supervivencia y mundos" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/combat/ExyliaCombatBanner.webp",
    tags: [
      { en: "PvP", es: "PvP" },
      { en: "Combat", es: "Combate" },
      { en: "Stats", es: "Estadísticas" },
      { en: "Folia", es: "Folia" },
    ],
    nav: COMBAT_NAV,
  },
  {
    id: "exyliajourney",
    name: "ExyliaJourney",
    tagline: { en: "Guided journeys that show new players the way, with cinematics", es: "Recorridos guiados que muestran el camino a los jugadores nuevos, con cinemáticas" },
    summary: {
      en: "Onboarding, tutorials and quest chains as journeys of steps that react to what players actually do — twenty-two objective types, from reaching a place or talking to an NPC to crafting, mining or another Exylia plugin's events — shown in the world for each player alone with a floating panel, a beacon, footprints along recorded routes, a locator-bar waypoint and glow, with RPG dialogues and a focus mode that keeps players on the journey, opened by in-game recorded cinematics that wait for the viewer, with scenes, actors and answers that branch the story, followed on a native journey screen, built in an in-game editor that goes live without a reload, and measured by a retention funnel that names the step losing the most players.",
      es: "Bienvenidas, tutoriales y cadenas de misiones como recorridos de pasos que reaccionan a lo que los jugadores hacen de verdad — veintidós tipos de objetivo, desde llegar a un lugar o hablar con un NPC hasta craftear, minar o los eventos de otro plugin de Exylia — mostrados en el mundo solo para cada jugador con un panel flotante, un faro, huellas por rutas grabadas, un waypoint en la barra localizadora y brillo, con diálogos RPG y un modo concentración que mantiene a los jugadores en el recorrido, abiertos con cinemáticas grabadas en el juego que esperan a quien las ve, con escenas, actores y respuestas que ramifican la historia, seguidos en una pantalla nativa de recorrido, creados en un editor en el juego que se aplica sin recargar, y medidos con un embudo de retención que señala el paso que pierde más jugadores.",
    },
    version: "1.2.0",
    purchase: "https://builtbybit.com/resources/exylia-jorney.136372/",
    status: "beta",
    category: { en: "Survival and worlds", es: "Supervivencia y mundos" },
    minecraft: "1.21.4+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/journey/ExyliaJourneyBanner.webp",
    tags: [
      { en: "Onboarding", es: "Bienvenida" },
      { en: "Quests", es: "Misiones" },
      { en: "Cinematics", es: "Cinemáticas" },
      { en: "Folia", es: "Folia" },
    ],
    nav: JOURNEY_NAV,
  },
  {
    id: "exyliamarket",
    name: "ExyliaMarket",
    tagline: { en: "Every way players buy and sell", es: "Todas las formas de comprar y vender" },
    summary: {
      en: "An auction house, timed auctions with auto-bids, buy orders, a bazaar order book, a server shop of nested shops edited in game with coupons, gifts and a cart, /sell with a worth list, sell wands and autosell, and safe face-to-face trades, with network groups, a shared price index, one /collect inbox and Discord webhooks.",
      es: "Casa de subastas, subastas con tiempo y pujas automáticas, pedidos de compra, un bazar con libro de órdenes, una tienda del servidor de tiendas anidadas editada en el juego con cupones, regalos y carrito, /sell con lista de precios, varitas de venta y autoventa, e intercambios cara a cara seguros, con grupos de red, un índice de precios compartido, un solo buzón /collect y webhooks de Discord.",
    },
    version: "1.3.0",
    purchase: "https://builtbybit.com/resources/exyliamarket.132053/",
    status: "stable",
    category: { en: "Economy and rewards", es: "Economía y premios" },
    minecraft: "1.21.1+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/market/ExyliaMarketBanner.webp",
    tags: [
      { en: "Economy", es: "Economía" },
      { en: "Auctions", es: "Subastas" },
      { en: "Shop", es: "Tienda" },
      { en: "Folia", es: "Folia" },
    ],
    nav: MARKET_NAV,
  },
  {
    id: "exyliaspawners",
    name: "ExyliaSpawners",
    tagline: { en: "Stackable spawners that cannot be duplicated", es: "Spawners apilables que no se pueden duplicar" },
    summary: {
      en: "Silk-touch spawners that go straight to the inventory and stack into one block, virtual storage with a cap instead of mobs on the floor, every vanilla mob plus item and ExyliaMobs types, tiers with four upgrade tracks, timed boosters, selling at the server's prices with autosell and ExyliaMarket sell wands (always paying the owner), corruption that has to be cleansed on site, trusted players, claim checks, holograms, anti-ESP, network-wide listing and selling, in-game editors, an economy dashboard with Discord alerts, and importers from SmartSpawner, WildStacker and RoseStacker.",
      es: "Spawners con Toque de seda que van directos al inventario y se apilan en un solo bloque, almacén virtual con tope en vez de mobs en el suelo, todos los mobs vanilla más tipos de objeto y de ExyliaMobs, tiers con cuatro líneas de mejora, potenciadores temporales, venta a los precios del servidor con autoventa y varitas de venta de ExyliaMarket (siempre cobra el dueño), corrupción que se purifica en el sitio, jugadores de confianza, comprobación de protecciones, hologramas, anti-ESP, listado y venta en toda la red, editores en el juego, un panel de economía con alertas de Discord e importadores desde SmartSpawner, WildStacker y RoseStacker.",
    },
    version: "1.1.0",
    purchase: "https://builtbybit.com/resources/exylia-spawners.136376/",
    status: "beta",
    category: { en: "Survival and worlds", es: "Supervivencia y mundos" },
    minecraft: "1.21.4+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/spawners/ExyliaSpawnersBanner.webp",
    tags: [
      { en: "Spawners", es: "Spawners" },
      { en: "Economy", es: "Economía" },
      { en: "Network", es: "Red" },
      { en: "Folia", es: "Folia" },
    ],
    nav: SPAWNERS_NAV,
  },
  {
    id: "exyliajobs",
    name: "ExyliaJobs",
    tagline: { en: "Jobs that guard the server economy", es: "Trabajos que protegen la economía del servidor" },
    summary: {
      en: "Twelve ready jobs with 21 action types, an economy guard (budget pacing, market rate with warm-up, fatigue, caps, dashboard and weekly Discord report), anti-exploit rules, levels, slots and auto-join, perks written as data with prestige stars, work orders with escrow and server orders, in-game and web editors, importers from Jobs Reborn, EcoJobs, ExcellentJobs and AdvancedJobs, and network support.",
      es: "Doce trabajos listos con 21 tipos de acción, una guardia económica (ritmo de presupuesto, tasa de mercado con calentamiento, fatiga, límites, panel e informe semanal de Discord), reglas antiexploit, niveles, ranuras y unión automática, mejoras definidas como datos con estrellas de prestigio, órdenes de trabajo con depósito en custodia y órdenes del servidor, editores en el juego y web, importadores desde Jobs Reborn, EcoJobs, ExcellentJobs y AdvancedJobs, y soporte de red.",
    },
    version: "1.1.0",
    purchase: "https://builtbybit.com/resources/exylia-jobs.136377/",
    status: "beta",
    category: { en: "Economy and rewards", es: "Economía y premios" },
    minecraft: "1.21.4+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/jobs/ExyliaJobsBanner.webp",
    tags: [
      { en: "Jobs", es: "Trabajos" },
      { en: "Economy", es: "Economía" },
      { en: "Network", es: "Red" },
      { en: "Folia", es: "Folia" },
    ],
    nav: JOBS_NAV,
  },
  {
    id: "exyliaclicker",
    name: "ExyliaClicker",
    tagline: { en: "An endless clicker farm with a Minecraft soul", es: "Una granja clicker sin fin con alma de Minecraft" },
    summary: {
      en: "Players harvest their own farm, sell the crops, upgrade, rebirth through eras, hire helpers, enchant their tools and fill an index. Built on ExyliaLib and fully translated into 7 languages.",
      es: "Los jugadores cosechan su propia granja, venden lo recolectado, mejoran, renacen a través de eras, contratan ayudantes, encantan sus herramientas y llenan un índice. Construido sobre ExyliaLib y traducido por completo a 7 idiomas.",
    },
    version: "1.0.0",
    status: "soon",
    category: { en: "Economy and rewards", es: "Economía y premios" },
    minecraft: "1.21.1+ · Folia 1.21.4+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/clicker/ExyliaClickerBanner.webp",
    tags: [
      { en: "Clicker", es: "Clicker" },
      { en: "Farming", es: "Granja" },
      { en: "Rebirth", es: "Renacimiento" },
      { en: "Folia", es: "Folia" },
    ],
    nav: CLICKER_NAV,
  },
  {
    id: "exyliatycoon",
    name: "ExyliaTycoon",
    tagline: { en: "A factory tycoon where the item changes as it travels", es: "Un tycoon de fábrica donde el objeto cambia mientras viaja" },
    summary: {
      en: "Every player gets a base drawn over one shared shell: droppers feed a conveyor, arches turn ore into ingots, tools and enchanted tools, and a collector pays cash. Buy on pads or place pieces yourself, rebirth through layers and eras, collect offline earnings, keep a daily streak and visit, like or co-op with friends. Content ships as customisable themes, with Forge included, edited in game and on the web with a pace check. Built on ExyliaLib.",
      es: "Cada jugador tiene una base dibujada sobre un shell compartido: los droppers alimentan una cinta, los arcos convierten el mineral en lingotes, herramientas y herramientas encantadas, y un recolector paga dinero. Compra en pads o coloca las piezas tú mismo, renace a través de capas y eras, cobra ganancias sin conexión, mantén una racha diaria y visita, da me gusta o juega en cooperativo con amigos. El contenido son temas personalizables, con Forge incluido, que se editan en el juego y en la web con una comprobación de ritmo. Construido sobre ExyliaLib.",
    },
    version: "1.0.0",
    status: "soon",
    category: { en: "Full game modes", es: "Modos completos" },
    minecraft: "1.21.1+ · Folia 1.21.4+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/tycoon/ExyliaTycoonBanner.webp",
    tags: [
      { en: "Tycoon", es: "Tycoon" },
      { en: "Factory", es: "Fábrica" },
      { en: "Rebirth", es: "Renacimiento" },
      { en: "Folia", es: "Folia" },
    ],
    nav: TYCOON_NAV,
  },
  {
    id: "exyliastore",
    name: "ExyliaStore",
    tagline: { en: "An in-game store over Tebex, PayNow, CraftingStore or your own currency", es: "Una tienda dentro del juego sobre Tebex, PayNow, CraftingStore o tu propia moneda" },
    summary: {
      en: "One store screen with live previews, carts and gifts. Every paid order is delivered exactly once across a whole network, even if a server crashes mid-delivery, and refunds and chargebacks take back what they gave. Community goals, sales, supporter boards, statues and Discord posts, compliance hints for Mojang's commercial guidelines, and imports of your gateway key. Works with Tebex, PayNow, CraftingStore or a server currency. Built on ExyliaLib.",
      es: "Una pantalla de tienda con vistas previas en vivo, carritos y regalos. Cada pedido pagado se entrega exactamente una vez en toda una red, incluso si un servidor se cae a mitad de entrega, y los reembolsos y contracargos recuperan lo entregado. Metas de la comunidad, rebajas, tablas de colaboradores, estatuas y avisos de Discord, avisos de cumplimiento de las normas comerciales de Mojang e importación de la clave de tu pasarela. Funciona con Tebex, PayNow, CraftingStore o una moneda del servidor. Construido sobre ExyliaLib.",
    },
    version: "1.0.0",
    status: "soon",
    category: { en: "Economy and rewards", es: "Economía y premios" },
    minecraft: "1.21.1+ · Folia 1.21.4+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/store/ExyliaStoreBanner.webp",
    tags: [
      { en: "Store", es: "Tienda" },
      { en: "Tebex", es: "Tebex" },
      { en: "PayNow", es: "PayNow" },
      { en: "Folia", es: "Folia" },
    ],
    nav: STORE_NAV,
  },
  {
    id: "exyliagenscore",
    name: "ExyliaGensCore",
    tagline: { en: "A gens game mode with plots, resonance chains and prestige", es: "Un modo de juego de gens con parcelas, cadenas de resonancia y prestigio" },
    summary: {
      en: "Players place generators on their own plot, sell what they make from a collector, and climb 30 tiers in five bands. Chains of neighbouring generators resonate, a touch of other bands makes fusion items, and Overdrive trades heat for output. Events, a demand board and meteors, prestige and ascension, token upgrades, away earnings, co-op, visits, tops and a contested warzone. Plots, islands or anywhere, network groups, imports from KGenerators, NextGens, AxGens and GensPlus, an admin hub and web editors. Built on ExyliaLib.",
      es: "Los jugadores colocan generadores en su propia parcela, venden lo que producen desde un recolector y suben 30 niveles en cinco bandas. Las cadenas de generadores vecinos resuenan, tocar otras bandas crea objetos de fusión y Overdrive cambia calor por producción. Eventos, un tablón de demanda y meteoritos, prestigio y ascensión, mejoras con tokens, ganancias por ausencia, cooperación, visitas, tops y una zona de guerra disputada. Parcelas, islas o en cualquier sitio, grupos de red, importación desde KGenerators, NextGens, AxGens y GensPlus, un panel de admin y editores web. Construido sobre ExyliaLib.",
    },
    version: "1.0.0",
    status: "soon",
    category: { en: "Full game modes", es: "Modos completos" },
    minecraft: "1.21.1+ · Folia 1.21.4+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/gens-core/ExyliaGensCoreBanner.webp",
    tags: [
      { en: "Gens", es: "Gens" },
      { en: "Plots", es: "Parcelas" },
      { en: "Prestige", es: "Prestigio" },
      { en: "Folia", es: "Folia" },
    ],
    nav: GENS_NAV,
  },
  {
    id: "exyliauhccore",
    name: "ExyliaUhcCore",
    tagline: { en: "Automatic UHC matches on maps made in advance", es: "Partidas UHC automáticas en mapas hechos de antemano" },
    summary: {
      en: "Players queue and matches form, run and end by themselves, several at once on one server. A background factory makes PvP-friendly map templates ahead of time, locally or shared across a network, so no world is generated while players wait. 17 modes from Classic with a Nether to Fast UHC, Meetup, Chaos and Moles, 45 scenarios, a border that is the show (drift, pulse and collapse zones, supply drops, hot zones, final arena), reconnecting bodies, spectating, ELO ranked with seasons, leaderboards, rewards and private games for events. Built on ExyliaLib.",
      es: "Los jugadores entran en la cola y las partidas se forman, se juegan y terminan solas, varias a la vez en un servidor. Una fábrica en segundo plano hace plantillas de mapa pensadas para PvP con antelación, en local o compartidas en una red, así que no se genera ningún mundo mientras los jugadores esperan. 17 modos, desde Classic con Nether hasta Fast UHC, Meetup, Chaos y Topos, 45 escenarios, una zona que es el espectáculo (zonas drift, pulse y collapse, suministros, zonas calientes, arena final), cuerpos que esperan a quien se reconecta, espectador, ranked con ELO y temporadas, rankings, recompensas y partidas privadas para eventos. Construido sobre ExyliaLib.",
    },
    version: "1.0.0",
    status: "soon",
    category: { en: "Full game modes", es: "Modos completos" },
    minecraft: "1.21.1+ · Folia 1.21.4+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/uhc-core/ExyliaUhcCoreBanner.webp",
    tags: [
      { en: "UHC", es: "UHC" },
      { en: "Automatic", es: "Automático" },
      { en: "Ranked", es: "Ranked" },
      { en: "Folia", es: "Folia" },
    ],
    nav: UHC_NAV,
  },
  {
    id: "exyliamanhuntcore",
    name: "ExyliaManhuntCore",
    tagline: { en: "Automatic Manhunt on a fresh world for every hunt", es: "Manhunt automático en un mundo nuevo para cada cacería" },
    summary: {
      en: "Players queue and hunts form, run and end by themselves, several at once on one server, each in its own Overworld, Nether and End made ahead of time and deleted afterwards. Five rule sets (Classic, Team Hunt, Assassin, Infection and Survival Hunt) with a head start, a compass that works across dimensions, 24 twists voted in a pavilion, reconnecting bodies, speedrun splits, spectating with an automatic camera and replayable highlights. Ratings, seasons, leaderboards and rewards, private hunts for parties, lobby and game servers, and imports from Manhunt+, Manhunt and GenManHunt. Built on ExyliaLib.",
      es: "Los jugadores entran en la cola y las cacerías se forman, se juegan y terminan solas, varias a la vez en un servidor, cada una en su propio Overworld, Nether y End hechos de antemano y borrados después. Cinco conjuntos de reglas (Classic, Team Hunt, Assassin, Infection y Survival Hunt) con ventaja, una brújula que funciona entre dimensiones, 24 giros votados en un pabellón, cuerpos que esperan a quien se reconecta, splits de speedrun, espectador con cámara automática y momentos destacados que se pueden repetir. Valoraciones, temporadas, rankings y recompensas, cacerías privadas para grupos, servidores lobby y de juego, e importación desde Manhunt+, Manhunt y GenManHunt. Construido sobre ExyliaLib.",
    },
    version: "1.0.0",
    status: "soon",
    category: { en: "Full game modes", es: "Modos completos" },
    minecraft: "1.21.1+ · Folia 1.21.4+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/manhunt-core/ExyliaManhuntCoreBanner.webp",
    tags: [
      { en: "Manhunt", es: "Manhunt" },
      { en: "Automatic", es: "Automático" },
      { en: "Ranked", es: "Ranked" },
      { en: "Folia", es: "Folia" },
    ],
    nav: MANHUNT_NAV,
  },
  {
    id: "exyliapets",
    name: "ExyliaPets",
    tagline: { en: "3D pets that hatch, level, evolve and fight beside their owner", es: "Mascotas 3D que nacen, suben de nivel, evolucionan y pelean junto a su dueño" },
    summary: {
      en: "58 pet species drawn as 3D models with packets, no resource pack. Players hatch them from standard and seasonal eggs with pity, level them by playing, evolve and fuse them, cast their abilities, have them fight in one of six roles, ride them and dress them in themed skins and hats. Screens with chest fallback, a staff panel with Pet Studio, custom species from Blockbench and imports from EcoPets and SimplePets. Built on ExyliaLib.",
      es: "58 especies de mascotas dibujadas como modelos 3D con paquetes, sin resource pack. Los jugadores las hacen nacer de huevos normales y de temporada con pity, las suben de nivel jugando, las evolucionan y fusionan, lanzan sus habilidades, las ven pelear en uno de seis papeles, las montan y las visten con aspectos temáticos y sombreros. Pantallas con menús de cofre como alternativa, panel de staff con Estudio de mascotas, especies propias desde Blockbench e importación desde EcoPets y SimplePets. Construido sobre ExyliaLib.",
    },
    version: "1.0.0",
    purchase: "https://plugins.exylia.net/exylia-pets",
    status: "stable",
    category: { en: "Survival and worlds", es: "Supervivencia y mundos" },
    minecraft: "1.21.1+ · Folia 1.21.4+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/pets/ExyliaPetsBanner.webp",
    tags: [
      { en: "Pets", es: "Mascotas" },
      { en: "3D models", es: "Modelos 3D" },
      { en: "Eggs", es: "Huevos" },
      { en: "Folia", es: "Folia" },
    ],
    nav: PETS_NAV,
  },
  {
    id: "exyliaenchants",
    name: "ExyliaEnchants",
    tagline: { en: "188 native custom enchantments with a power budget", es: "188 encantamientos personalizados nativos con presupuesto de poder" },
    summary: {
      en: "188 real enchantments registered before the worlds load, so the enchanting table, librarians, loot, anvil and grindstone treat them as their own. Each has a rarity, abilities written as data, a power budget per item, curses, armour set bonuses by element, an enchanter with books and support items, rules by world, region and mode, a catalogue with previews, a live tuner and training dummy, and importers from AdvancedEnchantments, EcoEnchants and ExcellentEnchants. No resource pack.",
      es: "188 encantamientos reales registrados antes de que carguen los mundos, así que la mesa de encantamientos, los aldeanos, el botín, el yunque y la piedra de afilar los tratan como propios. Cada uno tiene una rareza, habilidades escritas como datos, un presupuesto de poder por objeto, maldiciones, bonus de conjunto de armadura por elemento, un encantador con libros y objetos de apoyo, reglas por mundo, región y modo, un catálogo con vistas previas, un ajustador en vivo y un muñeco de entrenamiento, e importadores desde AdvancedEnchantments, EcoEnchants y ExcellentEnchants. Sin resource pack.",
    },
    version: "1.1.0",
    status: "beta",
    category: { en: "Survival and worlds", es: "Supervivencia y mundos" },
    minecraft: "1.21.4+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/enchants/ExyliaEnchantsBanner.webp",
    tags: [
      { en: "Enchants", es: "Encantamientos" },
      { en: "Balance", es: "Balance" },
      { en: "Importers", es: "Importadores" },
      { en: "Folia", es: "Folia" },
    ],
    nav: ENCHANTS_NAV,
  },
  {
    id: "exyliascreens",
    name: "ExyliaScreens",
    tagline: { en: "Menus from files: screens, chests and 3D", es: "Menús desde archivos: pantallas, cofres y 3D" },
    summary: {
      en: "A DeluxeMenus replacement with no Java and no resource pack, in three forms: full-screen HTML and CSS menus with a mouse cursor (Java 1.20.2+), chest menus and 3D menus in the world (Java 1.21.4+). Fallbacks you write link the form a client cannot draw to one it can, with commands, requirements, actions, per-player values, items that open a menu, hot reload and importers from DeluxeMenus and zMenu.",
      es: "Un reemplazo de DeluxeMenus sin Java y sin resource pack, en tres formas: menús HTML y CSS a pantalla completa con cursor de ratón (Java 1.20.2+), menús de cofre y menús 3D en el mundo (Java 1.21.4+). Las alternativas que escribes enlazan la forma que un cliente no puede dibujar con otra que sí, con comandos, requisitos, acciones, valores por jugador, objetos que abren un menú, recarga en caliente e importadores de DeluxeMenus y zMenu.",
    },
    version: "1.0.0",
    status: "beta",
    category: { en: "Staff and server", es: "Staff y servidor" },
    minecraft: "1.21.4+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/screens/ExyliaScreensBanner.webp",
    tags: [
      { en: "Menus", es: "Menús" },
      { en: "3D", es: "3D" },
      { en: "DeluxeMenus", es: "DeluxeMenus" },
      { en: "Folia", es: "Folia" },
    ],
    nav: SCREENS_NAV,
  },
  {
    id: "exyliawarzone",
    name: "ExyliaWarzone",
    tagline: { en: "Supply drops, power-ups, loot chests, regen zones and duel rooms", es: "Suministros, potenciadores, cofres de botín, zonas de regeneración y salas de duelo" },
    summary: {
      en: "Content for your combat areas, all built in game: supply drops falling on a parachute into envoy areas on a timetable, with tiers, loot tables and their own timings; power-ups that spin at set points or anywhere in an area and pay effects and rewards; chests and barrels that refill from a template's loot table with a countdown hologram; zones pasted back from a snapshot on a timer or once idle; and duel rooms that seal with a border, pay the winner and rebuild. Region flags for zones and rooms, boosters on rewards and announcements players can mute.",
      es: "Contenido para tus zonas de combate, todo creado en el juego: suministros que caen en paracaídas sobre las áreas de los envoys según un horario, con niveles, tablas de botín y tiempos propios; potenciadores que giran en puntos fijos o en cualquier lugar de un área y dan efectos y recompensas; cofres y barriles que se rellenan desde la tabla de botín de una plantilla con un holograma de cuenta atrás; zonas que se restauran desde una captura con un temporizador o al quedar inactivas; y salas de duelo que se cierran con un borde, pagan al ganador y se reconstruyen. Flags de región para zonas y salas, multiplicadores de recompensas y anuncios que cada jugador puede silenciar.",
    },
    version: "1.1.0",
    purchase: "https://builtbybit.com/resources/exylia-warzone.136374/",
    status: "beta",
    category: { en: "PvP and events", es: "PvP y eventos" },
    minecraft: "1.21.1+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/warzone/ExyliaWarzoneBanner.webp",
    tags: [
      { en: "Supply drops", es: "Suministros" },
      { en: "Regeneration", es: "Regeneración" },
      { en: "Duels", es: "Duelos" },
      { en: "Folia", es: "Folia" },
    ],
    nav: WARZONE_NAV,
  },
  {
    id: "exyliadisplays",
    name: "ExyliaDisplays",
    tagline: { en: "Holograms and NPCs, edited three ways", es: "Hologramas y NPCs, editados de tres formas" },
    summary: {
      en: "Packet holograms and NPCs with one click system: per-line size, motion and colour effects, items, blocks and heads, lines only some players see, pages each player reads alone, leaderboards with periods and per-viewer places, templates, buttons and hover text, holograms that ride a player, NPCs with mirror skins and speech bubbles, or drawn as one of 65 ready 3D models or your own from Blockbench with no resource pack. Edited from screens, commands or the YAML files, which apply on save. Imports DecentHolograms, HolographicDisplays, FancyHolograms, Citizens, FancyNpcs and ZNPCsPlus. Free and open source.",
      es: "Hologramas y NPCs por paquetes con un mismo sistema de clics: tamaño, movimiento y efectos de color por línea, ítems, bloques y cabezas, líneas que solo ven algunos jugadores, páginas que cada jugador lee por su cuenta, clasificaciones con periodos y puesto de cada jugador, plantillas, botones y texto al pasar el ratón, hologramas que van encima de un jugador, NPCs con skin espejo y bocadillos, o dibujados como uno de 65 modelos 3D listos o el tuyo de Blockbench sin resource pack. Se editan desde menús, comandos o los archivos YAML, que se aplican al guardar. Importa DecentHolograms, HolographicDisplays, FancyHolograms, Citizens, FancyNpcs y ZNPCsPlus. Gratis y de código abierto.",
    },
    version: "2.33.0",
    status: "stable",
    category: { en: "Staff and server", es: "Staff y servidor" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/displays/ExyliaDisplaysBanner.webp",
    download: "https://modrinth.com/plugin/exyliadisplays",
    tags: [
      { en: "Holograms", es: "Hologramas" },
      { en: "NPCs", es: "NPCs" },
      { en: "Imports", es: "Importaciones" },
      { en: "Folia", es: "Folia" },
    ],
    nav: DISPLAYS_NAV,
  },
  {
    id: "exyliaproxyutils",
    name: "ExyliaProxyUtils",
    tagline: { en: "The proxy half of ExyliaLib", es: "La mitad de ExyliaLib en el proxy" },
    summary: {
      en: "One jar for Velocity and BungeeCord that answers the backends over Redis: proxy commands from any Exylia plugin, cross-server teleports, network-wide lookups and kicks, punishments from LiteBans, LibertyBans, AdvancedBan or BanManager fed to ExyliaStaff, bans checked at login, and a jar that updates itself. Free.",
      es: "Un solo jar para Velocity y BungeeCord que responde a los backends por Redis: comandos en el proxy desde cualquier plugin de Exylia, teletransportes entre servidores, búsquedas y expulsiones en toda la red, sanciones de LiteBans, LibertyBans, AdvancedBan o BanManager enviadas a ExyliaStaff, baneos comprobados al entrar y un jar que se actualiza solo. Gratis.",
    },
    version: "2.4.0",
    status: "stable",
    category: { en: "Staff and server", es: "Staff y servidor" },
    minecraft: "Velocity 3.4+ · BungeeCord",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/proxy-utils/ExyliaProxyUtilsBanner.webp",
    download: "https://github.com/Exylia-Plugins/ExyliaProxyUtils/releases",
    tags: [
      { en: "Proxy", es: "Proxy" },
      { en: "Velocity", es: "Velocity" },
      { en: "BungeeCord", es: "BungeeCord" },
      { en: "Network", es: "Red" },
      { en: "Redis", es: "Redis" },
    ],
    nav: PROXYUTILS_NAV,
    standalone: true,
  },
  {
    id: "exyliaeconomy",
    name: "ExyliaEconomy",
    tagline: { en: "Server currencies, shared across a network", es: "Monedas del servidor, compartidas en toda la red" },
    summary: {
      en: "As many currencies as you want, kept in the database and edited in game, one published to Vault, payments with taxes and confirmations, banknotes a copy cannot redeem twice, interest, leaderboards, a ledger with rollback, and balances shared across every server. Free and open source.",
      es: "Tantas monedas como quieras, guardadas en la base de datos y editadas dentro del juego, una publicada en Vault, pagos con impuestos y confirmaciones, billetes que una copia no puede canjear dos veces, intereses, clasificaciones, un registro con reversión y saldos compartidos entre todos los servidores. Gratis y de código abierto.",
    },
    version: "1.4.0",
    status: "stable",
    category: { en: "Economy and rewards", es: "Economía y premios" },
    minecraft: "1.21.4+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/economy/ExyliaEconomyBanner.webp",
    download: "https://modrinth.com/plugin/exyliaeconomy",
    tags: [
      { en: "Economy", es: "Economía" },
      { en: "Vault", es: "Vault" },
      { en: "Network", es: "Red" },
      { en: "Folia", es: "Folia" },
    ],
    nav: ECONOMY_NAV,
  },
  {
    id: "exyliagraves",
    name: "ExyliaGraves",
    tagline: { en: "A grave where you died, collected exactly once", es: "Una tumba donde moriste, recogida una sola vez" },
    summary: {
      en: "A head where you fell holding exactly what you dropped, collected with one click, protected for the owner, with expiry and limits by rank, a /graves list across the network, paid teleports and staff restores — handed over exactly once on any server. Free and open source.",
      es: "Una cabeza donde caíste con exactamente lo que soltaste, recogida con un clic, protegida para el dueño, con caducidad y límites por rango, una lista /graves de toda la red, teletransportes de pago y restauraciones del staff — entregada una sola vez en cualquier servidor. Gratis y de código abierto.",
    },
    version: "1.13.0",
    status: "stable",
    category: { en: "Survival and worlds", es: "Supervivencia y mundos" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/graves/ExyliaGravesBanner.webp",
    download: "https://modrinth.com/plugin/exyliagraves",
    tags: [
      { en: "Graves", es: "Tumbas" },
      { en: "Network", es: "Red" },
      { en: "Folia", es: "Folia" },
    ],
    nav: GRAVES_NAV,
  },
  {
    id: "exyliaplayervaults",
    name: "ExyliaPlayerVaults",
    tagline: { en: "Personal vaults, open in one place at a time", es: "Baúles personales, abiertos en un solo sitio a la vez" },
    summary: {
      en: "Vaults per player kept in the database, their number and size set by rank, renamed, given icons, bought with any currency and searched by item, with staff browsing and history restores — open in exactly one window across the whole network. Free and open source.",
      es: "Baúles por jugador guardados en la base de datos, con cantidad y tamaño por rango, renombrables, con iconos, comprables con cualquier moneda y buscables por ítem, con navegación y restauración de historial para el staff — abiertos en una sola ventana en toda la red. Gratis y de código abierto.",
    },
    version: "1.13.0",
    status: "stable",
    category: { en: "Staff and server", es: "Staff y servidor" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/player-vaults/ExyliaPlayerVaultsBanner.webp",
    download: "https://modrinth.com/plugin/exyliaplayervaults",
    tags: [
      { en: "Vaults", es: "Baúles" },
      { en: "Storage", es: "Almacenamiento" },
      { en: "Network", es: "Red" },
      { en: "Folia", es: "Folia" },
    ],
    nav: PLAYERVAULTS_NAV,
  },
  {
    id: "exyliakillcam",
    name: "ExyliaKillCam",
    tagline: { en: "Watch your death again, through your killer's eyes", es: "Vuelve a ver tu muerte, a través de los ojos de tu asesino" },
    summary: {
      en: "The seconds before a death, replayed to the victim after the respawn through the killer's eyes: slow motion before the blow, a cut to the falling body, the killer's kill effect once more and a summary of who, with what and from how far — no resource pack, no client mod, and duels and events left alone. Free and open source.",
      es: "Los segundos antes de una muerte, reproducidos a la víctima tras reaparecer a través de los ojos del asesino: cámara lenta antes del golpe, un corte al cuerpo que cae, el efecto de kill del asesino otra vez y un resumen de quién, con qué y desde qué distancia — sin resource pack, sin mod de cliente, y sin tocar duelos ni eventos. Gratis y de código abierto.",
    },
    version: "1.11.0",
    status: "stable",
    category: { en: "Cosmetics", es: "Cosméticos" },
    minecraft: "1.21.4+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/killcam/ExyliaKillCamBanner.webp",
    download: "https://github.com/Exylia-Plugins/ExyliaKillCam/releases",
    tags: [
      { en: "Killcam", es: "Killcam" },
      { en: "Replays", es: "Repeticiones" },
      { en: "Folia", es: "Folia" },
    ],
    nav: KILLCAM_NAV,
  },
  {
    id: "exylialobby",
    name: "ExyliaLobby",
    tagline: { en: "A complete lobby, one module at a time", es: "Un lobby completo, módulo a módulo" },
    summary: {
      en: "A modular lobby, free and open source: spawn and protection, a hotbar of buttons, double jump and launch pads, a server selector with live counts, tab list and announcements, triggers that run actions from buttons, plates and areas, opt-in lobby PvP, parkour with endless modes and leaderboards, and gadgets. Sixteen modules switched on and off live, and everything edited in game.",
      es: "Un lobby modular, gratuito y de código abierto: spawn y protección, una hotbar de botones, doble salto y plataformas de lanzamiento, un selector de servidores con contadores en vivo, lista de jugadores y anuncios, disparadores que ejecutan acciones desde botones, placas y zonas, PvP de lobby opcional, parkour con modos infinitos y clasificaciones, y gadgets. Dieciséis módulos que se activan y desactivan en vivo, y todo se edita en el juego.",
    },
    version: "1.9.0",
    status: "beta",
    category: { en: "Staff and server", es: "Staff y servidor" },
    minecraft: "1.21.1+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/lobby/ExyliaLobbyBanner.webp",
    download: "https://github.com/Exylia-Plugins/ExyliaLobby/releases",
    tags: [
      { en: "Lobby", es: "Lobby" },
      { en: "Parkour", es: "Parkour" },
      { en: "Server selector", es: "Selector de servidores" },
      { en: "Folia", es: "Folia" },
    ],
    nav: LOBBY_NAV,
  },
  {
    id: "exylialink",
    name: "ExyliaLink",
    tagline: { en: "Discord accounts linked across your network", es: "Cuentas de Discord vinculadas en toda tu red" },
    summary: {
      en: "The Minecraft side of Exylia Link: players link their account to Discord for the whole network, the plugin reports who is online and in which LuckPerms groups, requires a linked account for chosen groups, runs the rewards Link grants, imports DiscordSRV links and answers login approvals in Discord. One jar for Paper, Spigot, Folia, Velocity and BungeeCord that updates itself. Free and open source.",
      es: "La parte de Minecraft de Exylia Link: los jugadores vinculan su cuenta con Discord para toda la red, el plugin informa de quién está conectado y en qué grupos de LuckPerms, exige una cuenta vinculada a los grupos que elijas, ejecuta las recompensas que concede Link, importa los vínculos de DiscordSRV y responde a las aprobaciones de inicio de sesión en Discord. Un solo jar para Paper, Spigot, Folia, Velocity y BungeeCord que se actualiza solo. Gratis y de código abierto.",
    },
    version: "1.2.0",
    status: "stable",
    category: { en: "Staff and server", es: "Staff y servidor" },
    minecraft: "1.17+ · Velocity 3 · BungeeCord",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/link/ExyliaLinkBanner.webp",
    download: "https://github.com/Exylia-Plugins/ExyliaLink/releases",
    tags: [
      { en: "Discord", es: "Discord" },
      { en: "Network", es: "Red" },
      { en: "Proxy", es: "Proxy" },
      { en: "Folia", es: "Folia" },
    ],
    nav: LINK_NAV,
    standalone: true,
  },
  {
    id: "exyliasandbox",
    name: "ExyliaSandBox",
    tagline: {
      en: "Disposable PvP worlds, generated",
      es: "Mundos PvP desechables, generados",
    },
    summary: {
      en: "Generated PvP worlds with their own terrain presets and border, a random-teleport entry, a 1v1 queue that drops two players facing each other, kits players write themselves, a kit room, and teleport pads that send everybody standing on them at once.",
      es: "Mundos PvP generados con sus propios presets de terreno y su borde, entrada por teletransporte aleatorio, una cola 1v1 que suelta a dos jugadores mir\u00e1ndose, kits que escribe cada jugador, una sala de kits y plataformas que mandan a la vez a todo el que est\u00e9 encima.",
    },
    version: "1.4.0",
    status: "stable",
    category: { en: "PvP and events", es: "PvP y eventos" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/sandbox/ExyliaSandBoxBanner.webp",
    purchase: "https://builtbybit.com/resources/exylia-sandbox.123503/",
    tags: [
      { en: "PvP", es: "PvP" },
      { en: "Worlds", es: "Mundos" },
      { en: "Kits", es: "Kits" },
      { en: "Folia", es: "Folia" },
    ],
    nav: SANDBOX_NAV,
  },
  {
    id: "exylialib",
    name: "ExyliaLib",
    tagline: { en: "The library behind the ecosystem", es: "La librería que sostiene el ecosistema" },
    summary: {
      en: "The modules every Exylia plugin builds on: typed configuration with languages, in-game settings and a web editor, a setup wizard, YAML menus, packet-drawn screens and HUD, database with network groups, leaderboards, placeholders, sequences, holograms, NPCs, ragdolls and custom mobs drawn with display entities, regions, replays, rewards, economy and one scheduler for Paper 1.21.1+ and Folia 1.21.4+.",
      es: "Los módulos sobre los que se apoya cada plugin de Exylia: configuración tipada con idiomas, ajustes en el juego y un editor web, un asistente de configuración, menús en YAML, pantallas y HUD dibujados con paquetes, base de datos con grupos de red, clasificaciones, placeholders, secuencias, hologramas, NPCs, ragdolls y mobs personalizados dibujados con display entities, regiones, repeticiones, recompensas, economía y un solo scheduler para Paper 1.21.1+ y Folia 1.21.4+.",
    },
    version: "1.622.0",
    status: "stable",
    category: { en: "Staff and server", es: "Staff y servidor" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/lib/ExyliaLibBanner.webp",
    tags: [
      { en: "Config", es: "Config" },
      { en: "Menus", es: "Menús" },
      { en: "Database", es: "Database" },
      { en: "Folia", es: "Folia" },
    ],
    nav: LIB_NAV,
  },
  {
    id: "exyliapracticebot",
    name: "ExyliaPracticeBot",
    tagline: { en: "A sparring partner that fights back", es: "Un rival de entrenamiento que responde" },
    summary: {
      en: "A PvP training bot each player spawns for themselves: seven combat models from sword to crystal, mace and boxing, five skill rungs that change reaction, aim and discipline, gear and buffs tuned from a menu, and a public API other plugins spawn it through.",
      es: "Un bot de entrenamiento de PvP que cada jugador genera para sí mismo: siete modelos de combate, de espada a crystal, mace y boxeo, cinco niveles de habilidad que cambian reacción, puntería y disciplina, equipo y buffs ajustables desde un menú, y una API pública desde la que otros plugins lo generan.",
    },
    version: "1.6.0",
    status: "stable",
    category: { en: "PvP and events", es: "PvP y eventos" },
    minecraft: "1.21.9+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/bot/ExyliaPracticeBotBanner.webp",
    purchase: "https://builtbybit.com/resources/exylia-practicebot-crystal-mace-pvp.90881/",
    tags: [
      { en: "PvP", es: "PvP" },
      { en: "Training", es: "Entrenamiento" },
      { en: "Bots", es: "Bots" },
      { en: "Folia", es: "Folia" },
    ],
    nav: PRACTICEBOT_NAV,
  },
  {
    id: "exyliatotemtrainer",
    name: "ExyliaTotemTrainer",
    tagline: { en: "Totem training and best-of duels", es: "Entrenamiento de tótems y duelos a varias rondas" },
    summary: {
      en: "Solo totem-pop drills at five tick speeds in six configurable modes, best-of duels against a chosen opponent, reactions graded PERFECT to SLOW, a leaderboard per mode, duel history and an admin surface that is only menus.",
      es: "Entrenamiento de pops de tótem en solitario a cinco velocidades en seis modos configurables, duelos a varias rondas contra un rival elegido, reacciones calificadas de PERFECT a SLOW, una tabla por modo, historial de duelos y una administración que es solo menús.",
    },
    version: "1.3.0",
    status: "stable",
    category: { en: "PvP and events", es: "PvP y eventos" },
    minecraft: "1.21+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/totem-trainer/ExyliaTotemTrainerBanner.webp",
    purchase: "https://builtbybit.com/resources/exylia-totemtrainer.124009/",
    tags: [
      { en: "Totems", es: "Tótems" },
      { en: "Duels", es: "Duelos" },
      { en: "Leaderboards", es: "Tablas" },
      { en: "Folia", es: "Folia" },
    ],
    nav: TOTEMTRAINER_NAV,
  },
  {
    id: "exyliaaimtrainer",
    name: "ExyliaAimTrainer",
    tagline: { en: "Aim drills and best-of aim duels", es: "Ejercicios de puntería y duelos a varias rondas" },
    summary: {
      en: "Packet targets every player sees alone: flick, reaction, tracking and combo drills tuned from the config, target size and distance chosen per player and weighed into a rating, best-of duels on the same target sequence, a board per drill plus an overall one, Java and Bedrock ranked apart, menus in five languages, and an admin surface that is only menus.",
      es: "Objetivos por paquetes que cada jugador ve solo: ejercicios de flick, reacción, tracking y combo ajustados desde la configuración, tamaño y distancia de objetivo elegidos por cada jugador y pesados en un rating, duelos a varias rondas sobre la misma secuencia de objetivos, una tabla por ejercicio y otra general, Java y Bedrock clasificados por separado, menús en cinco idiomas, y una administración que es solo menús.",
    },
    version: "1.3.0",
    status: "stable",
    category: { en: "PvP and events", es: "PvP y eventos" },
    minecraft: "1.21.4+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/aim-trainer/ExyliaAimTrainerBanner.webp",
    purchase: "https://builtbybit.com/resources/exyliaaimtrainer.126052/",
    tags: [
      { en: "Aim", es: "Puntería" },
      { en: "Duels", es: "Duelos" },
      { en: "Leaderboards", es: "Tablas" },
      { en: "Folia", es: "Folia" },
    ],
    nav: AIMTRAINER_NAV,
  },
  {
    id: "exyliastaff",
    name: "ExyliaStaff",
    tagline: { en: "Twenty-seven moderation modules, one paper trail", es: "Veintisiete módulos de moderación, un solo rastro" },
    summary: {
      en: "Staff mode with a hotbar of tools, packet-level vanish with rank levels, freeze for screenshares, silent inventory mirrors for online and offline players, staff and network chat, reports and help requests with alerts on every server, replays of the last minute before a death, report, freeze or suspicious moment, watched alone or together, with automatic capture rules, a punishment ladder enforced natively or through your ban plugin, with superior approval, an x-ray suspicion detector, inventory restore with item revocation, two-factor codes for staff, a staff log and audit, an in-game admin hub and settings, in six languages, and a link to Exylia Staff Web.",
      es: "Modo staff con una hotbar de herramientas, vanish a nivel de paquetes con niveles de rango, freeze para screenshares, espejos silenciosos de inventarios de jugadores conectados y desconectados, chat de staff y de red, reportes y peticiones de ayuda con alertas en todos los servidores, repeticiones del último minuto antes de una muerte, un reporte, un freeze o un momento sospechoso, vistas solo o en compañía, con reglas de captura automáticas, una escalera de sanciones aplicada de forma nativa o por tu plugin de baneos, con aprobación de un superior, un detector de sospecha de x-ray, restauración de inventarios con revocación de objetos, doble factor para el staff, un registro y una auditoría del staff, un panel de administración y ajustes en el juego, en seis idiomas, y un enlace con Exylia Staff Web.",
    },
    version: "1.10.0",
    status: "stable",
    category: { en: "Staff and server", es: "Staff y servidor" },
    minecraft: "1.21.1+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/staff/ExyliaStaffBanner.webp",
    purchase: "https://builtbybit.com/resources/exylia-staff.123500/",
    tags: [
      { en: "Staff mode", es: "Modo staff" },
      { en: "Vanish", es: "Vanish" },
      { en: "Reports", es: "Reportes" },
      { en: "Punishments", es: "Sanciones" },
      { en: "Network", es: "Red" },
      { en: "Folia", es: "Folia" },
    ],
    nav: STAFF_NAV,
  },
  {
    id: "exyliaanalytics",
    name: "ExyliaAnalytics",
    tagline: { en: "The agent behind Exylia Analytics", es: "El agente de Exylia Analytics" },
    summary: {
      en: "One jar for Paper, Spigot, Folia and Velocity that reports sessions, AFK, performance, punishments, votes, ranks, anticheat flags, PlaceholderAPI values, the economy and market trades to the Exylia Analytics dashboard: linked with a code, configured from the web, with no open port.",
      es: "Un solo jar para Paper, Spigot, Folia y Velocity que envía sesiones, AFK, rendimiento, sanciones, votos, rangos, avisos de anticheat, valores de PlaceholderAPI, la economía y las operaciones de mercado al panel de Exylia Analytics: se vincula con un código, se configura desde la web y no abre ningún puerto.",
    },
    version: "1.3.0",
    status: "stable",
    category: { en: "Staff and server", es: "Staff y servidor" },
    minecraft: "1.17+",
    banner: "https://s3.exylia.net/exylia-plugins/public/static/images/plugins/analytics/ExyliaAnalyticsBanner.webp",
    tags: [
      { en: "Dashboard", es: "Panel web" },
      { en: "Network", es: "Red" },
      { en: "Economy", es: "Economía" },
      { en: "Velocity", es: "Velocity" },
      { en: "Folia", es: "Folia" },
    ],
    nav: ANALYTICS_NAV,
  },
];

/**
 * The order the catalogue reads in — broadest first, the library last.
 *
 * Keyed by the English category so the grouping survives a translation, and
 * exhaustive on purpose: a category added to a plugin without a place here
 * lands at the end rather than disappearing.
 */
export const CATEGORY_ORDER = ["Full game modes", "PvP and events", "Survival and worlds", "Economy and rewards", "Cosmetics", "Staff and server"] as const;

export type CategoryGroup = { key: string; label: Localized; plugins: Plugin[] };

/** The catalogue, split by category and ordered by `CATEGORY_ORDER`. */
export function groupByCategory(list: Plugin[] = plugins): CategoryGroup[] {
  const groups = new Map<string, CategoryGroup>();
  for (const plugin of list) {
    const key = plugin.category.en;
    const group = groups.get(key) ?? { key, label: plugin.category, plugins: [] };
    group.plugins.push(plugin);
    groups.set(key, group);
  }
  const rank = (key: string) => {
    const i = CATEGORY_ORDER.indexOf(key as (typeof CATEGORY_ORDER)[number]);
    return i === -1 ? CATEGORY_ORDER.length : i;
  };
  return [...groups.values()].sort((a, b) => rank(a.key) - rank(b.key));
}

/** How many pages a plugin publishes, across both languages' shared structure. */
export function pageCount(plugin: Plugin): number {
  return plugin.nav.reduce((n, group) => n + group.pages.length, 0);
}

export function getPlugin(id: string): Plugin | undefined {
  return plugins.find((p) => p.id === id);
}

/** The plugins whose documentation is published. */
export const documentedPlugins = plugins.filter((p) => p.nav.length > 0);

/** Narrows an arbitrary string to a supported language, or falls back. */
export function toLang(value: string | undefined): Lang {
  return LANGS.includes(value as Lang) ? (value as Lang) : DEFAULT_LANG;
}

/** The same page's slug in another language, for the language toggle. */
export function translateSlug(plugin: string, slug: string, from: Lang, to: Lang): string | null {
  const entry = getPlugin(plugin);
  if (!entry) return null;
  for (const group of entry.nav) {
    const match = group.pages.find((p) => p.slugs[from] === slug);
    if (match) return match.slugs[to];
  }
  return null;
}
