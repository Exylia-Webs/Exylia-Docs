import { createRouter } from "@tanstack/react-router";
import { NotFound } from "./components/NotFound";
import { routeTree } from "./routeTree.gen";

// Any unknown path is answered with the prerendered /404/ page. Read that path as /404/ on the
// client, so the page hydrates the tree it was rendered with (the path never exists anyway).
const notFoundPath =
  typeof document !== "undefined" && document.querySelector('meta[name="exylia-page"][content="404"]') ? location.pathname : null;

export function getRouter() {
  return createRouter({
    routeTree,
    // Every URL of the site ends in `/` (canonicals, sitemap, links already shared): keep it.
    trailingSlash: "always",
    // Hover, focus or touch a link and its route data starts loading: the click finds it ready.
    defaultPreload: "intent",
    scrollRestoration: true,
    defaultNotFoundComponent: NotFound,
    rewrite: notFoundPath
      ? {
          input: ({ url }) => {
            if (url.pathname === notFoundPath) url.pathname = "/404/";
            return url;
          },
          output: ({ url }) => {
            if (url.pathname === "/404/" || url.pathname === "/404") url.pathname = notFoundPath;
            return url;
          },
        }
      : undefined,
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
