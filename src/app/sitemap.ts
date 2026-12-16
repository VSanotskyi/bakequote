import { indexableOrigin, makeSitemap } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap() {
  return makeSitemap(indexableOrigin());
}
