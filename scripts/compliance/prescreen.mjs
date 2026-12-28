// Runs the gate's offline layers (platform, legal, halal, repetition) on one
// candidate BEFORE it is recorded as used. The gate still runs afterwards and
// stays the authority. This only stops a topic being consumed, and a day's slot
// being lost, on a video the gate was always going to refuse.
//
// Why: in the week to 27 Dec 2026 the gate blocked 8 reels. Each one was already
// in topicsUsed, so it was never offered again and nothing replaced it that day.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runRules, SEVERITY } from "./rules.mjs";
import { runHalalRules } from "./halal.mjs";
import { checkRepetition } from "./similarity.mjs";

const DATA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../data");

function read(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(path.join(DATA, file), "utf8").replace(/^\uFEFF/, ""));
  } catch (err) {
    if (fallback !== undefined) return fallback;
    throw err;
  }
}

/** Returns the list of blocking findings. Empty means the gate should pass it. */
export function prescreen({ slug, meta, props, outDir, history }) {
  const policy = read("compliance-policy.json");
  const licences = read("audio-licences.json", { tracks: [] });
  const imagery = read("animate-imagery-review.json", { assets: [] });

  // The rest of the batch is whatever already sits in the day's folder.
  const batch = fs.readdirSync(outDir)
    .filter((f) => f.endsWith(".meta.json") && f !== `${slug}.meta.json`)
    .map((f) => {
      const other = f.replace(/\.meta\.json$/, "");
      const m = JSON.parse(fs.readFileSync(path.join(outDir, f), "utf8").replace(/^\uFEFF/, ""));
      let p = { beats: [] };
      try { p = JSON.parse(fs.readFileSync(path.join(outDir, `${other}.props.json`), "utf8")); } catch {}
      return { slug: other, meta: m, props: p, ...m, id: other };
    });

  const keys = new Set([...batch, { id: slug, meta }]
    .map((b) => `${b.id}::${(b.meta && b.meta.channelId) || "default"}`));
  const past = (history || []).filter(
    (v) => v && !keys.has(`${v.id}::${v.channelId || "default"}`));

  const rep = checkRepetition(
    { id: slug, title: meta.title, description: meta.description,
      themeId: meta.themeId, fontFamilyId: meta.fontFamilyId,
      audioUrl: meta.audioUrl, niche: meta.niche,
      palette: props.palette, channelId: meta.channelId || null },
    past, batch, policy);

  return [
    ...runRules(meta, props, policy, licences),
    ...runHalalRules(meta, props, policy, imagery),
    ...rep.findings,
  ].filter((f) => f.severity === SEVERITY.BLOCK);
}
