import { getCollection, type CollectionEntry } from "astro:content";

export const SITE = {
  title: "2083",
  author: "Brendan McCormick",
  email: "brendanemccormick@gmail.com",
  description:
    "A showcase for contemporary art pieces located somewhere between art and design. Informed by a simple impulse or thought and influenced by process and circumstance, the work attempts to present the qualities inherent in an object or material.",
  // Only the production build gets indexed and a canonical URL
  isProd: process.env.SITE_ENV === "prod",
};

export type Work = CollectionEntry<"works">;

export const WORK_ORDER = [
  "diaspora",
  "tyre-fragments",
  "a-piece-of-chalk",
  "tops",
  "packing-tape-cones",
  "ex-football",
  "found-objects",
  "posidonias",
  "72-rolls-32-balls",
] as const;

/** Works in the configured carousel order; validates the complete work set at build time. */
export async function getWorks(): Promise<Work[]> {
  const works = await getCollection("works");
  const worksById = new Map(works.map((work) => [work.id, work]));
  const seen = new Set<string>();

  for (const id of WORK_ORDER) {
    if (seen.has(id)) throw new Error(`work ID "${id}" appears twice in WORK_ORDER`);
    seen.add(id);
    if (!worksById.has(id)) throw new Error(`WORK_ORDER references missing work "${id}"`);
  }

  for (const work of works) {
    if (!seen.has(work.id)) throw new Error(`work "${work.id}" is missing from WORK_ORDER`);
  }

  return WORK_ORDER.map((id) => worksById.get(id)!);
}

export const workUrl = (work: Work) => `/${work.id}/`;

/** "Sheikh Zayed Road _ E11 — Tyre fragments" */
export const fullTitle = (work: Work) =>
  work.data.location ? `${work.data.location} — ${work.data.title}` : work.data.title;
