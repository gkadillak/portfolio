import { getCollection } from "astro:content";
import type { APIRoute } from "astro";
import { accents } from "../data/site";

/** Rough markdown → plain text, good enough for substring search. */
const plain = (md = "") =>
  md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "")
    .replace(/[*_`~]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** Static index the ⌘K search palette fetches on first open. */
export const GET: APIRoute = async () => {
  const writing = (await getCollection("writing")).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );
  const index = writing.map((w) => ({
    href: `/writing/${w.id}`,
    title: w.data.title,
    kicker: w.data.kicker,
    date: w.data.date,
    color: accents[w.data.accent].solid,
    dek: w.data.dek,
    lede: w.data.lede,
    body: plain(w.body),
  }));
  return new Response(JSON.stringify(index), {
    headers: { "Content-Type": "application/json" },
  });
};
