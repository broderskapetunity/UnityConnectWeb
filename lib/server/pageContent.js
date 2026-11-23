import "server-only";
import { getCachedSiteContent } from "@lib/server/cache";
import { failUnlessBuilding } from "@lib/server/isr";
import { mergeContent } from "@lib/content";
import { DEFAULT_CONTENT } from "@lib/defaultContent";

/**
 * Innholdet for en redigerbar side: det som er lagret i adminpanelet, med
 * standardtekst for felt som mangler eller er tomme.
 */
export async function getPageContent(page) {
  const defaults = DEFAULT_CONTENT[page] || {};
  try {
    return mergeContent(defaults, await getCachedSiteContent(page));
  } catch (error) {
    failUnlessBuilding(error, `Feil ved henting av innhold for «${page}»:`);
    return defaults;
  }
}
