import { indexableOrigin, makeRobots } from "@/lib/seo";

export const dynamic = "force-static";

export default function robots() {
  return makeRobots(indexableOrigin());
}
