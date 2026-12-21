// Editorial Reel — the first archetype of the visual rebuild.
//
// WHY THIS EXISTS
// The existing ThemedShort renders every beat as centred text floating on a
// soft radial blur. Preview stills showed the result: content occupies a band
// across the middle and roughly three quarters of a 1080x1920 frame is empty
// gradient. Twelve videos shipped that way, differing only in hue, which is
// why they read as one video posted repeatedly.
//
// The rules this composition follows, all of them reactions to what the
// stills actually showed:
//
//   1. FILL THE FRAME. Type is set to the edges with a hard margin, not
//      centred in a void. Nothing floats.
//   2. FLAT COLOUR, NO GLOW. Structure comes from blocks, rules and scale,
//      not from a blurred light source. Flat colour also compresses well,
//      which is half the reason the old output looked soft.
//   3. HARD CUTS. Beats snap. No cross-fade, because a fade on a 5-second
//      beat reads as lag on a phone.
//   4. ONE IDEA PER BEAT, and the idea is a real fact, never filler.
//
// Content comes entirely from props, so nothing here invents a number.
//
// ---------------------------------------------------------------------------
// AMENDMENT, 15 Aug 2026 — rule 2 and rule 3 were overcorrections.
//
// Eight reels were rendered and read off contact sheets in one sitting. Every
// frame is type on an unmoving flat fill. Read as stills they look composed;
// played on a phone they look like a slide deck, because for whole seconds at
// a time not one pixel changes. Rule 2 was written against a blurred radial
// glow and it correctly killed that. It also, unintentionally, banned texture
// and movement of any kind, and rule 3 turned every one of the five or six
// beat boundaries into a slide change.
//
// What is added below is motion and texture, NOT decoration:
//
//   Grain      feTurbulence, re-seeded on a short cycle so it crawls. The
//              cheapest possible answer to "a perfectly clean flat block is
//              what a template looks like".
//   Drift      Three planes of large geometry moving at different rates
//              behind the type. Carries no meaning by design.
//   BeatShell  A ~3.5% push-in across each beat plus a 7-frame edge wipe on
//              entry. The push means no frame is ever static; the wipe means
//              a beat boundary reads as an edit rather than a slide advance.
//   Words      Mask reveal instead of fade. Type slides up from behind a
//              hard edge, which is the single biggest difference between
//              this and a PowerPoint transition.
//   Pips       Per-beat progress segments rather than one sweeping bar. A
//              bar says "some left". Segments say "two to go", which is the
//              thing that actually keeps a thumb still.
//
// None of this needs an asset, a credit balance or a network call: it is all
// CSS and SVG, it renders identically every time, and it costs nothing per
// video. That matters more than it sounds — the generative image and video
// connectors on this account have three free generations left between them,
// so anything that depends on them cannot run six times a week.
//
// Rule 1 and rule 4 are untouched, and rule 2's real intent — structure from
// blocks, rules and scale, never from a glow — still holds. There is no blur
// anywhere below.
// ---------------------------------------------------------------------------

import React from "react";
import {
  AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring, Audio, staticFile,
  OffthreadVideo, Img, Easing,
} from "remotion";
import { Motif, resolveNiche, secondaryNiche } from "./motifs";

// Niche reaches Drift via context rather than a prop threaded through six
// beat components. BeatShell is the one call site that needs it; every beat
// component keeps its existing signature unchanged, which was worth more
// than a "clean" prop chain this session, since it keeps this diff small
// enough to review carefully without a working render to check it against.
const NicheContext = React.createContext<string | undefined>(undefined);

export type ReelBeat =
  // typingSound is opt-in and OFF unless a topic sets it explicitly true.
  // Added 10 Sep 2026 at the channel owner's request ("typing sound for
  // each letter, carefully, on some of the videos"). Plays
  // sounds/bbmw0-type-click.wav once per glyph, at that glyph's own reveal
  // frame (see CodeBeat below) — same stagger CODE_CHAR_STAGGER already
  // uses in generate-reels.mjs, so sound and glyph pop-in never drift apart.
  // NOT enabled on any topic yet and NOT safe to enable on one without
  // reading scripts/data/audio-licences.json's entry for that file first:
  // the source noise clears the halal bar on its own, but a steady
  // per-letter cadence is the same shape as the 72bpm pulse this project
  // already removed for reading as a beat, and that specific question is
  // still open, owner sign-off only. See VISUAL-DIRECTION-BRIEF.md,
  // "Typing sound for CodeBeat (per-letter)".
  | { kind: "code"; chars: string; caption: string; durationInFrames: number; typingSound?: boolean }
  | { kind: "statement"; lead?: string; text: string; note?: string; durationInFrames: number }
  | { kind: "credit"; name: string; role: string; year: string; durationInFrames: number }
  | { kind: "figure"; value: string; unit?: string; context: string; durationInFrames: number }
  | { kind: "kicker"; text: string; durationInFrames: number }
  | { kind: "sign"; handle: string; line: string; durationInFrames: number }
  // Real photo or video footage, full-bleed. Added 1 Sep 2026, opt-in only: a
  // topic gets one of these ONLY when scripts/data/animate-imagery-review.json
  // has a matching, cleared entry for `src` — see that file and the halal
  // section of compliance-policy.json. durationInFrames is NOT computed by
  // generate-reels.mjs the way every other beat's is; it is set to the real
  // asset's own length, because the picture, not the caption, sets the pace
  // here. Every other beat kind, every other topic, is completely unaffected
  // by this addition: it is purely additive to the ReelBeat union.
  | { kind: "media"; assetType: "image" | "video"; src: string; caption?: string; note?: string; durationInFrames: number };

export type ReelProps = {
  palette: { bg: string; ink: string; accent: string; muted: string };
  beats: ReelBeat[];
  /** Ambient bed. Ducked automatically whenever voiceUrl is also set. */
  audioUrl?: string;
  audioVolume?: number;
  /** Narration. The primary track when present; the bed sits under it. */
  voiceUrl?: string;
  voiceVolume?: number;
  /** Hold the narration back this many frames. The opening beat has to finish
   *  its own animation before anyone speaks over it — on the Konami reel the
   *  code types itself in silence, and the voice arrives on the last glyph. */
  voiceDelayInFrames?: number;
  /** Closing call to action, rendered on the sign beat of every reel.
   *  Platform-specific: "Subscribe" means nothing on Instagram. Defaults to
   *  the YouTube wording. */
  cta?: string;
  /** Topic niche (see scripts/data/channels.json), used to pick the pair of
   *  background motifs from motifs.tsx. Optional: an unset or unrecognised
   *  niche falls back to the "tech" motif pair rather than rendering blank. */
  niche?: string;
};

/** How far the ambient bed drops when narration is present.
 *  A fixed duck rather than a sidechain: the browser does not expose the
 *  voice's envelope during render, so a dynamic duck cannot be computed.
 *  Fixed is predictable and, unlike a badly tuned compressor, never pumps. */
const BED_DUCK = 0.38;

const SANS = '"Helvetica Neue", Inter, Arial, system-ui, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

/** Snap in. Stiff and short: on a phone, slow easing reads as lag. */
const useSnap = (delay = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping: 14, stiffness: 220, mass: 0.5 } });
};

/** A colour block that wipes across, used to divide the frame. */
const Wipe: React.FC<{ colour: string; top: string; height: string; delay?: number; from?: "left" | "right" }> =
({ colour, top, height, delay = 0, from = "left" }) => {
  const a = useSnap(delay);
  const w = interpolate(a, [0, 1], [0, 100], { extrapolateRight: "clamp" });
  return (
    <div style={{
      position: "absolute", top, height, background: colour,
      [from]: 0, width: `${w}%`,
    } as React.CSSProperties} />
  );
};

/** Words arrive one at a time, sliding up from behind a hard mask edge.
 *
 *  This used to be opacity plus a small translate. A fade is what a slide
 *  deck does; a mask reveal is what an edit does, and the difference is most
 *  of the reason the old output read as static. The outer span is the mask —
 *  overflow hidden with padding and an equal negative margin so descenders
 *  (g, y, p) are not sheared off by the very edge doing the revealing. */
const Words: React.FC<{
  text: string; size: number; colour: string; weight?: number;
  delay?: number; stagger?: number; font?: string; lineHeight?: number; tracking?: number;
}> = ({ text, size, colour, weight = 800, delay = 0, stagger = 2, font = SANS, lineHeight = 0.98, tracking = -0.02 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = String(text).split(/\s+/).filter(Boolean);
  const slack = Math.ceil(size * 0.18);
  // Mask the display type, fade the body copy.
  //
  // Masking every word turned out to be wrong for notes. A note is 40px and
  // wraps across three or four lines, so a word caught mid-slide sits below
  // its own baseline as a clipped sliver while its neighbours are already
  // set — frames 40 and 60 of the mantis reel showed "cannot" and "tell"
  // hanging under the line like a layout bug. Motion design masks headlines,
  // not paragraphs, and this is why. Display type is one short line where
  // the slide reads as intent; body copy just needs to arrive.
  const mask = size >= 70;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: `0 ${size * 0.22}px`, lineHeight }}>
      {words.map((w, i) => {
        const a = spring({ frame: frame - delay - i * stagger, fps, config: { damping: 15, stiffness: 240, mass: 0.5 } });
        if (!mask) {
          return (
            <span key={i} style={{
              fontFamily: font, fontSize: size, fontWeight: weight, color: colour,
              letterSpacing: `${tracking}em`, display: "inline-block",
              opacity: a, transform: `translateY(${(1 - a) * size * 0.3}px)`,
            }}>{w}</span>
          );
        }
        return (
          <span key={i} style={{
            display: "inline-block", overflow: "hidden",
            paddingBottom: slack, marginBottom: -slack,
          }}>
            {/* Opacity ramps to solid in the first ~45% of the slide. Without
                it the mask produces a hard-edged sliver of a half-arrived
                word, which on a contact sheet reads as a rendering bug rather
                than an animation — frame 60 of the mantis reel showed "tell"
                as a detached fragment under its own line. Reaching full
                opacity early keeps it a reveal, not a fade. */}
            <span style={{
              fontFamily: font, fontSize: size, fontWeight: weight, color: colour,
              letterSpacing: `${tracking}em`, display: "inline-block",
              opacity: Math.min(1, a * 2.2),
              transform: `translateY(${(1 - a) * 108}%)`,
            }}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

/** Film grain. feTurbulence re-seeded every other frame so it crawls the way
 *  real grain does rather than sitting still like a texture PNG. Kept under
 *  0.1 opacity: this should register as surface, never as noise. The seed is
 *  in the filter id because two beats sharing an id would share a filter. */
const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.09 }) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 2) % 10;
  return (
    <svg
      aria-hidden
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity, mixBlendMode: "overlay", pointerEvents: "none" }}
    >
      <filter id={`grain-${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} stitchTiles="stitch" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
    </svg>
  );
};

/** Four planes drifting at different rates behind the type, low opacity, no
 *  fill — it has to survive behind 100px type without ever competing with a
 *  word. Its entire job is that the background is in motion, so a held frame
 *  does not read as a screenshot. Rates differ so the planes separate into
 *  depth. Positions, sizes, opacities and rates below are UNCHANGED from the
 *  original four-generic-shape version: only what is drawn in the two large,
 *  most visually prominent slots has changed, from a plain circle and a
 *  plain square to a real per-niche motif from motifs.tsx (added 1 Sep 2026,
 *  in response to feedback that the reels carried no real visual content).
 *  Keeping the transform math identical means the one thing that changed is
 *  what shape moves, not how it moves — the motion itself was already
 *  working and was not worth risking unseen. The two small accent shapes
 *  are left as plain outlines on purpose, so four detailed motifs never
 *  compete with each other, let alone with a word. */
const Drift: React.FC<{ ink: string; accent: string; niche?: string }> = ({ ink, accent, niche }) => {
  const frame = useCurrentFrame();
  const n1 = resolveNiche(niche);
  const n2 = secondaryNiche(n1);
  const plane = (rate: number, size: number, x: number, y: number, c: string, o: number, round: boolean, spin: number) =>
    ({
      position: "absolute" as const,
      width: size, height: size, left: `${x}%`, top: `${y}%`,
      borderRadius: round ? "50%" : 0,
      border: `${round ? 3 : 2}px solid ${c}`,
      opacity: o,
      transform: `translateY(${-frame * rate}px) rotate(${frame * spin}deg)`,
    });
  const motifSlot = (rate: number, x: number, y: number, o: number, spin: number) =>
    ({
      position: "absolute" as const,
      left: `${x}%`, top: `${y}%`, opacity: o,
      transform: `translateY(${-frame * rate}px) rotate(${frame * spin}deg)`,
    });
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }} aria-hidden>
      <div style={motifSlot(0.50, -26, 62, 0.10, 0)}>
        <Motif niche={n1} size={340} colour={accent} strokeWidth={3} />
      </div>
      <div style={motifSlot(0.28, 58, 82, 0.07, 0.045)}>
        <Motif niche={n2} size={230} colour={ink} strokeWidth={2.4} />
      </div>
      <div style={plane(0.88, 300, 72, 10, accent, 0.12, true, 0)} />
      <div style={plane(0.16, 200, 8, 30, ink, 0.06, false, -0.07)} />
    </div>
  );
};

/** Every beat sits on this: flat fill, drift, grain, a slow push in, and a
 *  wipe on entry.
 *
 *  The push is 3.5% across the whole beat. It is deliberately below the
 *  threshold where anyone notices it happening — the point is not the zoom,
 *  it is that no frame in the video is ever identical to the one before it.
 *
 *  The entry wipe replaces the hard cut of rule 3. Seven frames, a quarter of
 *  a second: too fast to read as a fade on a phone, slow enough that a beat
 *  boundary looks like an edit instead of a slide advance. */
const BeatShell: React.FC<{
  bg: string; ink: string; accent: string; dur: number; children: React.ReactNode;
}> = ({ bg, ink, accent, dur, children }) => {
  const frame = useCurrentFrame();
  const niche = React.useContext(NicheContext);
  const push = interpolate(frame, [0, Math.max(1, dur)], [1, 1.035], { extrapolateRight: "clamp" });
  const enter = interpolate(frame, [0, 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 45%" }}>
        <Drift ink={ink} accent={accent} niche={niche} />
        {children}
      </AbsoluteFill>
      <Grain />
      <div style={{
        position: "absolute", inset: 0, background: bg, pointerEvents: "none",
        transform: `translateY(${-enter * 101}%)`,
      }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- beats

const PAD = 72;

// Frames over which the last beat dissolves into the solid accent field that
// frame 0 opens on. 10 frames is a third of a second at 30fps: long enough to
// read as a deliberate resolve, short enough to leave the CTA up for most of
// the sign beat (it lands at frame 26 of a ~96-frame beat).
const LOOP_FRAMES = 10;

// Glyph reveal onset, kept as one constant so the spring's start frame (used
// for the visual pop-in) and the typing-click Sequence's start frame (added
// below) can never drift apart from each other or from generate-reels.mjs's
// own CODE_CHAR_STAGGER=4, which is what actually spaces `chars` out over
// durationInFrames when a topic's beat is authored.
const CODE_GLYPH_ONSET = 6;
const CODE_GLYPH_STAGGER = 4;

const CodeBeat: React.FC<{ b: Extract<ReelBeat, { kind: "code" }>; p: ReelProps["palette"] }> = ({ b, p }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chars = [...b.chars];
  return (
    <BeatShell bg={p.bg} ink={p.ink} accent={p.accent} dur={b.durationInFrames}>
      <Wipe colour={p.accent} top="0%" height="26%" delay={0} />
      <div style={{
        position: "absolute", inset: `26% ${PAD}px 0`, display: "flex",
        flexDirection: "column", justifyContent: "center",
      }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 18 }}>
          {chars.map((c, i) => {
            const a = spring({ frame: frame - CODE_GLYPH_ONSET - i * CODE_GLYPH_STAGGER, fps, config: { damping: 12, stiffness: 260, mass: 0.5 } });
            return (
              <span key={i} style={{
                fontFamily: MONO, fontSize: 132, fontWeight: 700, color: p.ink,
                opacity: a, transform: `scale(${0.6 + a * 0.4})`, display: "inline-block",
              }}>{c}</span>
            );
          })}
        </div>
        <div style={{ height: 6, background: p.accent, width: "38%", marginTop: 56 }} />
        <div style={{ marginTop: 34 }}>
          <Words text={b.caption} size={46} colour={p.muted} weight={600} delay={chars.length * 4 + 10} />
        </div>
      </div>
      {/* One click per glyph, same onset frame as that glyph's own spring
          pop-in above, so the ear and the eye agree on when each letter
          "arrives". A 4-frame Sequence per glyph exactly fills the gap to
          the next glyph at any fps (CODE_GLYPH_STAGGER is in frames, so the
          gap is fps-invariant) — no overlap between consecutive clicks. See
          the ReelBeat.code.typingSound comment above: OFF unless a topic
          sets it, and not yet cleared to enable on a real topic. */}
      {b.typingSound ? chars.map((_, i) => (
        <Sequence key={`click-${i}`} from={CODE_GLYPH_ONSET + i * CODE_GLYPH_STAGGER} durationInFrames={CODE_GLYPH_STAGGER}>
          <Audio src={staticFile("sounds/bbmw0-type-click.wav")} volume={0.6} />
        </Sequence>
      )) : null}
    </BeatShell>
  );
};

const StatementBeat: React.FC<{ b: Extract<ReelBeat, { kind: "statement" }>; p: ReelProps["palette"]; opening?: boolean }> = ({ b, p, opening }) => {
  // On the opening beat, a lead of three words or more IS the hook. It used to
  // render as a 30px mono eyebrow, unreadable on a phone in the seconds that
  // decide whether anyone stays. There it is now the largest thing on screen,
  // fully visible as soon as the flash-snap clears, and the body steps down.
  // One or two word leads ("The myth") remain eyebrow labels.
  const hook = opening && (b.lead ?? "").trim().split(/\s+/).length >= 3;
  return (
    // bg is p.accent directly. It used to be p.bg with a full-height accent
    // Wipe painted over it, but that wipe sat above the drift layer and hid it
    // completely - the shell's own entry wipe does the same reveal job.
    <BeatShell bg={p.accent} ink={p.bg} accent={p.bg} dur={b.durationInFrames}>
      <div style={{ position: "absolute", inset: `${PAD}px ${PAD}px`, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        {hook ? (
          <div style={{ fontFamily: SANS, fontSize: (b.lead ?? "").length > 90 ? 70 : 88, fontWeight: 900, lineHeight: 1.04, letterSpacing: "-0.025em", color: p.bg, marginBottom: 48, paddingBottom: 40, borderBottom: `6px solid ${p.bg}` }}>
            {b.lead}
          </div>
        ) : b.lead ? (
          <div style={{ fontFamily: MONO, fontSize: 30, letterSpacing: "0.22em", color: p.bg, opacity: 0.72, marginBottom: 34 }}>
            {b.lead.toUpperCase()}
          </div>
        ) : null}
        <Words text={b.text} size={hook ? 62 : 104} colour={p.bg} weight={hook ? 700 : 900} delay={hook ? 10 : 4} />
        {b.note ? (
          <div style={{ marginTop: 44, maxWidth: "86%" }}>
            <Words text={b.note} size={40} colour={p.bg} weight={500} delay={20} lineHeight={1.25} tracking={0} />
          </div>
        ) : null}
      </div>
    </BeatShell>
  );
};

const CreditBeat: React.FC<{ b: Extract<ReelBeat, { kind: "credit" }>; p: ReelProps["palette"] }> = ({ b, p }) => {
  const a = useSnap(4);
  return (
    <BeatShell bg={p.bg} ink={p.ink} accent={p.accent} dur={b.durationInFrames}>
      <div style={{ position: "absolute", inset: `${PAD}px ${PAD}px`, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{
          fontFamily: MONO, fontSize: 190, fontWeight: 700, color: "transparent",
          WebkitTextStroke: `2px ${p.muted}`, lineHeight: 0.9,
          opacity: a, transform: `translateX(${(1 - a) * -40}px)`,
        }}>{b.year}</div>
        <div style={{ height: 6, background: p.accent, width: 140, margin: "38px 0 34px" }} />
        <Words text={b.name} size={88} colour={p.ink} weight={800} delay={12} />
        <div style={{ marginTop: 28, maxWidth: "88%" }}>
          <Words text={b.role} size={40} colour={p.muted} weight={500} delay={26} lineHeight={1.25} tracking={0} />
        </div>
      </div>
    </BeatShell>
  );
};

const FigureBeat: React.FC<{ b: Extract<ReelBeat, { kind: "figure" }>; p: ReelProps["palette"] }> = ({ b, p }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame, fps, config: { damping: 16, stiffness: 200, mass: 0.6 } });
  // Count up to the real number. The value comes from props, never invented.
  const target = parseInt(String(b.value).replace(/[^0-9]/g, ""), 10);
  const shown = Number.isFinite(target)
    ? String(Math.round(interpolate(a, [0, 1], [0, target]))).padStart(String(target).length, "0")
    : b.value;
  return (
    // Strokes are p.bg here, not p.ink: this beat's field IS p.ink, so an
    // ink-coloured drift plane would be invisible against it.
    <BeatShell bg={p.ink} ink={p.bg} accent={p.accent} dur={b.durationInFrames}>
      <Wipe colour={p.bg} top="34%" height="66%" delay={2} from="right" />
      <div style={{ position: "absolute", inset: `${PAD}px ${PAD}px`, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
          <span style={{ fontFamily: SANS, fontSize: 300, fontWeight: 900, color: p.accent, lineHeight: 0.82, letterSpacing: "-0.04em" }}>
            {shown}
          </span>
          {b.unit ? (
            <span style={{ fontFamily: SANS, fontSize: 76, fontWeight: 800, color: p.accent }}>{b.unit}</span>
          ) : null}
        </div>
        {/* p.ink, not p.bg. The wipe above paints the lower two thirds in
            p.bg, and this line sits inside that band — set in p.bg it was
            dark on dark and rendered invisible. The contact sheet showed the
            beat as a bare number with no context at all. */}
        <div style={{ marginTop: 48, maxWidth: "90%" }}>
          <Words text={b.context} size={48} colour={p.ink} weight={600} delay={18} lineHeight={1.2} tracking={0} />
        </div>
      </div>
    </BeatShell>
  );
};

// Real footage, full-bleed, with a bottom scrim so a short caption stays
// legible over whatever is actually in the frame. Deliberately its own beat
// rather than a low-opacity texture behind text like Drift: the whole point
// of this beat existing is that the picture is the content, not decoration
// behind it. A slow push from 1.04 to 1.10 (tighter than BeatShell's 3.5%,
// because five real seconds of footage can carry more motion than a static
// SVG motif before it reads as excessive) keeps it from sitting dead still.
// No grain here on top of real footage grain/compression of its own — the
// feTurbulence overlay was built to give life to a flat colour fill, and on
// top of real video it just looks like a dirty lens.
const MediaBeat: React.FC<{ b: Extract<ReelBeat, { kind: "media" }>; p: ReelProps["palette"] }> = ({ b, p }) => {
  const frame = useCurrentFrame();
  const push = interpolate(frame, [0, Math.max(1, b.durationInFrames)], [1.04, 1.10], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: p.bg, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 50%" }}>
        {b.assetType === "video" ? (
          <OffthreadVideo
            src={staticFile(b.src)}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <Img
            src={staticFile(b.src)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        )}
      </AbsoluteFill>
      {/* Bottom scrim, fading to p.bg, so caption text (set in p.ink, which
          is what every other beat already uses for text on a p.bg field)
          stays readable regardless of what colour or brightness the footage
          itself is at that point in the clip. */}
      <div style={{
        position: "absolute", left: 0, right: 0, bottom: 0, height: "46%",
        background: `linear-gradient(to bottom, transparent, ${p.bg} 88%)`,
        pointerEvents: "none",
      }} />
      {b.caption ? (
        <div style={{ position: "absolute", left: PAD, right: PAD, bottom: 130 }}>
          <Words text={b.caption} size={58} colour={p.ink} weight={800} delay={6} />
          {/* Optional second line, added 13 Oct 2026 so a footage beat can carry
              a fact and not just a title. It lands after the caption has set,
              so the screen changes at least twice inside a short beat. */}
          {b.note ? (
            <div style={{ marginTop: 26 }}>
              <Words text={b.note} size={40} colour={p.ink} weight={600} delay={34} stagger={1} lineHeight={1.12} />
            </div>
          ) : null}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const KickerBeat: React.FC<{ b: Extract<ReelBeat, { kind: "kicker" }>; p: ReelProps["palette"] }> = ({ b, p }) => (
  <BeatShell bg={p.bg} ink={p.ink} accent={p.accent} dur={b.durationInFrames}>
    <div style={{ position: "absolute", inset: `${PAD}px ${PAD}px`, display: "flex", alignItems: "center" }}>
      <Words text={b.text} size={112} colour={p.ink} weight={900} delay={2} stagger={3} />
    </div>
    <Wipe colour={p.accent} top="88%" height="12%" delay={16} />
  </BeatShell>
);

// The call to action lives HERE, in the composition, not in the topic data.
//
// Put in topics-rich.json it would be one field among twenty, forgotten on the
// first topic somebody adds in a hurry, and then silently absent from that
// video forever. In the sign beat it is structural: every reel ends with it,
// and no topic can omit it by accident.
//
// Wording is per-platform because "Subscribe" is a YouTube verb and Instagram
// does not have one. cta is threaded down from props; generate-shorts sets it
// from the channel's platform, and the default is the YouTube form because
// that is where most of these end up.
const SignBeat: React.FC<{
  b: Extract<ReelBeat, { kind: "sign" }>; p: ReelProps["palette"]; cta: string;
}> = ({ b, p, cta }) => {
  const a = useSnap(2);
  // Arrives after the line and the rule, so it reads as a closing address
  // rather than competing with the last thing the video actually said.
  const c = useSnap(26);
  return (
    // Field is p.accent, so both drift colours come off the other two stops.
    <BeatShell bg={p.accent} ink={p.bg} accent={p.ink} dur={b.durationInFrames}>
      <div style={{ position: "absolute", inset: `${PAD}px ${PAD}px`, display: "flex", flexDirection: "column", justifyContent: "flex-end", paddingBottom: 160 }}>
        <Words text={b.line} size={82} colour={p.bg} weight={900} delay={2} />
        <div style={{ height: 5, background: p.bg, width: `${a * 100}%`, margin: "44px 0 30px", opacity: 0.6 }} />

        {/* Set larger than the handle and in the sans face: this is the ask,
            and the handle is only the address it points at. */}
        <div style={{
          fontFamily: SANS, fontSize: 54, fontWeight: 900, color: p.bg,
          letterSpacing: "-0.02em", lineHeight: 1.05,
          opacity: c, transform: `translateY(${(1 - c) * 18}px)`,
        }}>{cta}</div>

        <div style={{
          fontFamily: MONO, fontSize: 40, letterSpacing: "0.14em", color: p.bg,
          opacity: c * 0.85, marginTop: 18,
        }}>
          {b.handle}
        </div>
      </div>
    </BeatShell>
  );
};

// ---------------------------------------------------------------- shell

const renderBeat = (b: ReelBeat, p: ReelProps["palette"], cta: string, opening: boolean) => {
  switch (b.kind) {
    case "code":      return <CodeBeat b={b} p={p} />;
    case "statement": return <StatementBeat b={b} p={p} opening={opening} />;
    case "credit":    return <CreditBeat b={b} p={p} />;
    case "figure":    return <FigureBeat b={b} p={p} />;
    case "kicker":    return <KickerBeat b={b} p={p} />;
    case "sign":      return <SignBeat b={b} p={p} cta={cta} />;
    case "media":     return <MediaBeat b={b} p={p} />;
    default:          return null;
  }
};

export const EditorialReel: React.FC<ReelProps> = ({
  palette, beats, audioUrl, audioVolume = 0.4,
  voiceUrl, voiceVolume = 1, voiceDelayInFrames = 0,
  cta = "Subscribe for more.", niche,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bedVolume = voiceUrl ? audioVolume * BED_DUCK : audioVolume;
  // Start frame of each beat, computed once so the pips and the sequences
  // agree. Deriving them twice is how a progress indicator drifts out of
  // sync with the thing it is indicating.
  const starts: number[] = [];
  beats.reduce((acc, b) => { starts.push(acc); return acc + b.durationInFrames; }, 0);
  let cursor = 0;

  // Opening pattern interrupt (added 18 Aug 2026, per VISUAL-DIRECTION-BRIEF).
  //
  // The research is blunt about this: 50-60% of drop-off happens in the first
  // three seconds, and a pattern interrupt inside the first 5s adds ~23%
  // retention over a static-ish open. Beat 1 already had the shell's own
  // 7-frame bg wipe, but that is the SAME move every beat makes, so the video
  // opens on nothing the eye reads as an event.
  //
  // This is a full-frame ACCENT flash that snaps away: the whole screen is the
  // reel's accent for ~2 frames, then scales up and wipes off the top over the
  // next handful, revealing beat 1 underneath. A colour flip plus a scale snap,
  // which is exactly the two mechanisms the brief names. Bounded hard to the
  // first ~9 frames — by openDone it is a no-op, so nothing past frame 9 in any
  // reel changes. Rendered and checked at frames 0/3/6/12 before commit; a
  // still is enough here because this is a colour/scale state, not a loop seam.
  const openSpring = spring({ frame, fps, config: { damping: 16, stiffness: 240, mass: 0.5 } });
  const openFade = interpolate(frame, [0, 2, 8], [1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const openLift = interpolate(openSpring, [0, 1], [0, -104], { extrapolateRight: "clamp" });
  const openScale = interpolate(openSpring, [0, 1], [1.12, 1], { extrapolateRight: "clamp" });

  // Loop seam (added 5 Oct 2026, per VISUAL-DIRECTION-BRIEF "make the reel loop").
  //
  // Shorts and Reels autoplay the video again from frame 0, and frame 0 of
  // every reel is the opening flash above: a solid palette.accent field. The
  // sign beat that ends every reel is ALSO a palette.accent field, with the
  // closing text on it. So the two ends already share their colour; what
  // made the replay read as a jump was the text, the drift and the pips
  // vanishing in one frame. This veil lifts a solid accent field over the
  // last LOOP_FRAMES, so the final frame IS frame 0. The replay then reads
  // as one continuous accent beat that snaps open into beat 1, which is the
  // flash-snap doing the job it was built for. Keyed to the summed beat
  // length, not to the sign beat, so it holds even if a reel ever ends on
  // a different beat kind (it then fades that beat to accent instead).
  // Checked by rendering the last frames and frames 0 to 8 side by side.
  const total = beats.reduce((acc, b) => acc + b.durationInFrames, 0);
  const loopVeil = interpolate(frame, [total - LOOP_FRAMES, total - 1], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad),
  });
  return (
    <NicheContext.Provider value={niche}>
    <AbsoluteFill style={{ background: palette.bg }}>
      {audioUrl ? <Audio src={staticFile(audioUrl)} volume={bedVolume} /> : null}
      {/* Narration last so it sits on top of the bed in the mix graph. */}
      {voiceUrl ? (
        <Sequence from={voiceDelayInFrames} name="narration">
          <Audio src={staticFile(voiceUrl)} volume={voiceVolume} />
        </Sequence>
      ) : null}
      {beats.map((b, i) => {
        const from = cursor;
        cursor += b.durationInFrames;
        return (
          <Sequence key={i} from={from} durationInFrames={b.durationInFrames}>
            {renderBeat(b, palette, cta, i === 0)}
          </Sequence>
        );
      })}
      {/* Beat pips, replacing the single sweeping hairline.
          A continuous bar only says "some left". Segments say "two to go",
          and a countable remainder is what actually holds a thumb.
          mixBlendMode difference against white inverts whatever is behind,
          so the pips stay legible on every beat — including the figure beat,
          whose field is palette.ink, and the sign beat, whose field is
          palette.accent. A fixed colour would have vanished on one of them. */}
      <div style={{ position: "absolute", left: PAD, right: PAD, bottom: 30, display: "flex", gap: 8, mixBlendMode: "difference" }}>
        {beats.map((b, i) => {
          const done = starts[i];
          const t = Math.max(0, Math.min(1, (frame - done) / Math.max(1, b.durationInFrames)));
          return (
            <div key={i} style={{ flex: b.durationInFrames, height: 5, background: "rgba(255,255,255,0.26)", overflow: "hidden" }}>
              <div style={{ width: `${t * 100}%`, height: "100%", background: "#fff" }} />
            </div>
          );
        })}
      </div>

      {/* Loop veil: see the loop-seam note above. Under the opening flash in
          paint order so the two can never stack; they cannot overlap in time
          on any reel longer than LOOP_FRAMES plus the flash anyway. */}
      {loopVeil > 0 ? (
        <AbsoluteFill aria-hidden style={{ background: palette.accent, opacity: loopVeil, pointerEvents: "none" }} />
      ) : null}

      {/* Opening flash-snap. Sits topmost so it covers beat 1 for the first
          couple of frames, then scales up and lifts off the top edge, gone by
          frame ~8. openFade drops it to fully transparent regardless, so it can
          never linger. pointerEvents none — it is pure surface. */}
      {openFade > 0 ? (
        <AbsoluteFill
          aria-hidden
          style={{
            background: palette.accent,
            opacity: openFade,
            transform: `translateY(${openLift}%) scale(${openScale})`,
            transformOrigin: "50% 50%",
            pointerEvents: "none",
          }}
        />
      ) : null}
    </AbsoluteFill>
    </NicheContext.Provider>
  );
};

export default EditorialReel;
