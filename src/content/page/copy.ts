import type { Language } from "../site.ts";
import { en } from "./en.ts";
import { es } from "./es.ts";
import { pt } from "./pt.ts";
import type { PageCopy } from "./type.ts";

/** The designed page's copy, by language; a language missing here fails the type check. */
export const PAGE_COPY: Readonly<Record<Language, PageCopy>> = { pt, en, es };
