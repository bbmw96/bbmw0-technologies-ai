// Public title and source list for a reel.
//
// Two defects, both seen live on 21 Dec 2026:
//  1. topics-rich.json sources are written "url: research note" (older ones
//     "url - note" with a dash). Only the dash form was being stripped, so
//     private verification notes ("Read via a fetch agent...") were published
//     in YouTube descriptions.
//  2. The uploader appends " #Shorts" and cuts at 100 characters, so a 100
//     character title went out ending "#Sho" and mid sentence.

export const TITLE_MAX = 100 - " #Shorts".length;

export function sourceRef(source) {
  const s = String(source).trim();
  const url = s.match(/https?:\/\/\S+/);
  if (url) return url[0].replace(/[\s:,;.]+$/, "");
  return s.split(/\s[\u2014\u2013-]\s/)[0].trim();
}

export function sourceList(sources) {
  return [...new Set((sources || []).map(sourceRef).filter(Boolean))]
    .map((s) => `- ${s}`)
    .join("\n");
}

const clip = (s, n) => {
  if (s.length <= n) return s;
  const cut = s.slice(0, n + 1);
  const sp = cut.lastIndexOf(" ");
  return (sp > n * 0.6 ? cut.slice(0, sp) : s.slice(0, n)).replace(/[\s,;:.]+$/, "");
};

// Some topics use `lead` as a hook ("Bananas are radioactive"), others as a one
// or two word label ("Tech"). Only a hook (3+ words) belongs in the title. If
// hook plus body does not fit, the hook stands alone rather than being followed
// by half a sentence.
export function reelTitle(beat, fallback) {
  const rawLead = String(beat.lead || "").trim().replace(/[.:,;\s]+$/, "");
  const lead = rawLead.split(/\s+/).filter(Boolean).length >= 3 ? rawLead : "";
  const body = String(beat.text || beat.caption || "").trim();
  if (lead && body) {
    const both = `${lead}. ${body}`;
    if (both.length <= TITLE_MAX) return both;
    return clip(lead, TITLE_MAX);
  }
  return clip(lead || body || fallback, TITLE_MAX);
}

// One description line per beat. Credit and figure beats carry their subject in
// name/year and value/unit; without those the line read as a fragment ("offered
// NASA the AG-7") with nobody doing the offering.
export function beatLine(b) {
  const body = [b.text || b.caption, b.note || b.role || b.context].filter(Boolean).join(" ");
  if (b.name) return `${b.name}${b.year ? ` (${b.year})` : ""}: ${body}`;
  if (b.value && body) return `${[b.value, b.unit].filter(Boolean).join(" ")}: ${body}`;
  return body;
}
