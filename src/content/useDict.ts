import { getRouteApi } from "@tanstack/react-router";
import type { dict } from "./dictionary";
import type { Picked } from "./pick";

/** The site's chrome strings in one language. */
export type Dict = Picked<typeof dict>;

const langRoute = getRouteApi("/$lang");

/** The dictionary in the page's language, as the `/$lang` loader picked it. */
export const useDict = () => langRoute.useLoaderData({ select: (data) => data.d });
