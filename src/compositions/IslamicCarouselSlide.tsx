// Carousel slides for ig-blankdiscussions. Quran/Hadith content, one script
// per slide (not five scripts crammed onto one image - see the channel's
// _niche_note in channels.json and VISUAL-DIRECTION-BRIEF.md for why).
//
// STILL-RENDERED, NOT VIDEO. Each slide is rendered once with `remotion
// still` (same technique already proven in this repo for preview frames) at
// a single frame, so there is no animation logic here at all - just layout.
//
// THEME ROTATION
// The channel owner asked for every post's colours/style to be "very unique
// and different" from post to post, not just different from the other three
// channels. THEMES below is the curated set that gets rotated through, one
// per POST (all slides within one post share a theme, so the carousel reads
// as one coherent post while consecutive posts still look distinct). Keep
// this list growing over time rather than picking randomly per slide within
// a post - the whole point is coherence within a post, variety across posts.
//
// SCRIPT COVERAGE IS A REAL RISK, NOT A STYLING CHOICE
// Six languages, five distinct scripts, on one pipeline (Malay added 2026-09-15
// rides the existing Latin/SANS stack, so it did not add a sixth font
// requirement) means a font stack that quietly falls back to "no glyph" boxes
// is worse than no post at all. The stacks below were chosen for what ships
// with Windows (this renders through a local headless Chromium on the
// project's own Windows machine) and were verified by actually rendering a
// still and looking at it - see the render log referenced from
// VISUAL-DIRECTION-BRIEF.md's "BlankDiscussions carousels" section. If this
// ever renders on a different OS/CI runner, re-verify - do not assume the
// same stack has the same coverage there.
import { delayRender, continueRender, staticFile } from "remotion";
import React from "react";

export type ThemeKey = "emerald-gold" | "midnight-silver" | "terracotta-cream" | "plum-rose" | "indigo-saffron" | "sapphire-pearl" | "garnet-amber" | "obsidian-jade" | "ivory-cobalt" | "charcoal-copper" | "amber-slate" | "rosewood-mint" | "azure-sand" | "crimson-pewter" | "olive-gold" | "violet-ash" | "teal-bronze" | "maroon-linen" | "cobalt-ember" | "forest-blush" | "onyx-turquoise" | "clay-frost" | "basalt-marigold" | "linen-periwinkle" | "umber-mauve" | "aubergine-citrine" | "byzantium-sage" | "chalk-vermilion" | "cerulean-honey" | "slate-copper" | "steel-blossom" | "pine-lavender" | "walnut-aqua" | "ink-saffron-rose" | "mulberry-seafoam" | "denim-peach" | "sandstone-navy" | "celadon-plum" | "lilac-pine" | "mist-garnet" | "ocean-coral" | "graphite-lemon" | "espresso-sky" | "navy-lime" | "carbon-orchid" | "bone-teal" | "dune-indigo" | "peat-coral" | "fjord-amber" | "wine-pistachio" | "sable-aqua" | "pewter-saffron" | "bronze-ice" | "moss-ivory" | "cocoa-teal" | "ash-vermilion" | "spruce-honey" | "chaste-01" | "chaste-02" | "chaste-03" | "chaste-04" | "chaste-05" | "chaste-06" | "chaste-07" | "chaste-08" | "chaste-09" | "chaste-10" | "chaste-11" | "chaste-12" | "chaste-13" | "chaste-14" | "chaste-15" | "chaste-16" | "chaste-17" | "chaste-18" | "chaste-19" | "chaste-20" | "chaste-21" | "chaste-22" | "chaste-23" | "chaste-24" | "chaste-25" | "chaste-26" | "chaste-27" | "chaste-28" | "chaste-29" | "chaste-30" | "chaste-31" | "chaste-32" | "chaste-33" | "chaste-34" | "chaste-35" | "chaste-36" | "chaste-37" | "chaste-38" | "chaste-39" | "chaste-40" | "chaste-41" | "chaste-42" | "chaste-43" | "chaste-44" | "chaste-45" | "chaste-46" | "chaste-47" | "chaste-48" | "chaste-49" | "chaste-50" | "chaste-51" | "chaste-52" | "chaste-53" | "chaste-54" | "chaste-55" | "chaste-56" | "chaste-57" | "chaste-58" | "chaste-59" | "chaste-60" | "chaste-61" | "chaste-62" | "chaste-63" | "chaste-64" | "chaste-65" | "chaste-66" | "chaste-67" | "chaste-68" | "chaste-69" | "chaste-70" | "chaste-71" | "chaste-72" | "chaste-73" | "chaste-74" | "chaste-75" | "chaste-76" | "chaste-77" | "chaste-78" | "chaste-79" | "chaste-80" | "chaste-81" | "chaste-82" | "chaste-83" | "chaste-84" | "chaste-85" | "chaste-86" | "chaste-87" | "chaste-88" | "chaste-89" | "chaste-90" | "chaste-91" | "chaste-92" | "chaste-93" | "chaste-94" | "chaste-95" | "chaste-96" | "chaste-98" | "chaste-99" | "chaste-100" | "chaste-101" | "chaste-102" | "chaste-103" | "chaste-104" | "chaste-105" | "chaste-106" | "chaste-107" | "chaste-108" | "chaste-109" | "chaste-110" | "chaste-111";

export const THEMES: Record<ThemeKey, { bg: string; ink: string; accent: string; muted: string; label: string }> = {
  "emerald-gold": { bg: "#0B2B26", ink: "#F5F1E6", accent: "#C9A227", muted: "#8FB6AC", label: "Emerald & Gold" },
  "midnight-silver": { bg: "#0E1116", ink: "#ECEFF4", accent: "#9AA5B1", muted: "#4B5563", label: "Midnight & Silver" },
  "terracotta-cream": { bg: "#F4ECE1", ink: "#3A2A1D", accent: "#B5502F", muted: "#A98F73", label: "Terracotta & Cream" },
  "plum-rose": { bg: "#241221", ink: "#F6E9EE", accent: "#C97B9B", muted: "#8A6A80", label: "Plum & Rose Gold" },
  "indigo-saffron": { bg: "#1B1F3B", ink: "#F3EFE4", accent: "#E8A23D", muted: "#5C6491", label: "Indigo & Saffron" },
  "sapphire-pearl": { bg: "#0A2540", ink: "#EAF2FA", accent: "#7EC8E3", muted: "#3D5A73", label: "Sapphire & Pearl" },
  "garnet-amber": { bg: "#2B0F14", ink: "#F5E6DC", accent: "#D98E4A", muted: "#6B3A3F", label: "Garnet & Amber" },
  "obsidian-jade": { bg: "#0E1512", ink: "#EDF3EF", accent: "#3FA796", muted: "#4C5C56", label: "Obsidian & Jade" },
  "ivory-cobalt": { bg: "#F0EBDD", ink: "#1F2A44", accent: "#2F6FB0", muted: "#8A93A6", label: "Ivory & Cobalt" },
  "charcoal-copper": { bg: "#1A1A1A", ink: "#F2EAE0", accent: "#C1712F", muted: "#6B6560", label: "Charcoal & Copper" },
  "amber-slate": { bg: "#1E2530", ink: "#F4EFE3", accent: "#E0A458", muted: "#5B6879", label: "Amber & Slate" },
  "rosewood-mint": { bg: "#3A1620", ink: "#F3E9E4", accent: "#6FBFA0", muted: "#8A5A63", label: "Rosewood & Mint" },
  "azure-sand": { bg: "#EDE3D0", ink: "#1E3A4C", accent: "#3E7C97", muted: "#A79A7C", label: "Azure & Sand" },
  "crimson-pewter": { bg: "#241017", ink: "#F1E7E6", accent: "#B23A48", muted: "#6E5C5F", label: "Crimson & Pewter" },
  "olive-gold": { bg: "#20240F", ink: "#F2EFDE", accent: "#C7A03D", muted: "#5E6448", label: "Olive & Gold" },
  "violet-ash": { bg: "#1C1830", ink: "#EDE9F6", accent: "#8E7BC2", muted: "#544F70", label: "Violet & Ash" },
  "teal-bronze": { bg: "#0D2B2B", ink: "#EAF3F1", accent: "#B8843F", muted: "#3F6664", label: "Teal & Bronze" },
  "maroon-linen": { bg: "#F1E9DD", ink: "#3B1A1A", accent: "#8C2F2F", muted: "#A08D75", label: "Maroon & Linen" },
  "cobalt-ember": { bg: "#101B33", ink: "#EDF1FA", accent: "#D9713C", muted: "#3E4E70", label: "Cobalt & Ember" },
  "forest-blush": { bg: "#122419", ink: "#F1EDE6", accent: "#D98CA0", muted: "#42624F", label: "Forest & Blush" },
  "onyx-turquoise": { bg: "#141414", ink: "#EDEDED", accent: "#3FBFAE", muted: "#5C5C5C", label: "Onyx & Turquoise" },
  "clay-frost": { bg: "#E7E2DA", ink: "#2C2A26", accent: "#8CA3AE", muted: "#9C9184", label: "Clay & Frost" },
  "basalt-marigold": { bg: "#1B1D1F", ink: "#F5F2EA", accent: "#E8B94A", muted: "#5A5D61", label: "Basalt & Marigold" },
  "linen-periwinkle": { bg: "#F2EEE4", ink: "#2A2A3D", accent: "#7B87C9", muted: "#A39E8E", label: "Linen & Periwinkle" },
  "umber-mauve": { bg: "#2A1B12", ink: "#F5EDE3", accent: "#C98C82", muted: "#6B5A4A", label: "Umber & Mauve" },
  "aubergine-citrine": { bg: "#2A1830", ink: "#F4EEF2", accent: "#D8C24A", muted: "#6E5872", label: "Aubergine & Citrine" },
  "byzantium-sage": { bg: "#3A0D1F", ink: "#F1E9DC", accent: "#7FA66B", muted: "#6E4A57", label: "Byzantium & Sage" },
  "chalk-vermilion": { bg: "#EDE6DC", ink: "#2B1B14", accent: "#C0432E", muted: "#A08E7A", label: "Chalk & Vermilion" },
  "cerulean-honey": { bg: "#0E2A47", ink: "#F5EFE0", accent: "#E3A857", muted: "#5B7A99", label: "Cerulean & Honey" },
  "slate-copper": { bg: "#1F2937", ink: "#F5F1E8", accent: "#C77B4D", muted: "#6B7A8F", label: "Slate & Copper" },
  "steel-blossom": { bg: "#22303C", ink: "#F4F1E8", accent: "#D98BAA", muted: "#5A6B78", label: "Steel & Blossom" },
  "pine-lavender": { bg: "#1E3530", ink: "#F3F0E6", accent: "#B9A3E3", muted: "#5F7A72", label: "Pine & Lavender" },
  "walnut-aqua": { bg: "#3A2A20", ink: "#F5EDE0", accent: "#7FD1C7", muted: "#8A7467", label: "Walnut & Aqua" },
  "ink-saffron-rose": { bg: "#E6EEE9", ink: "#1F2A2B", accent: "#7A2E5A", muted: "#8DA399", label: "Sage & Plum" },
  "mulberry-seafoam": { bg: "#2E1F2B", ink: "#F6EFEA", accent: "#8ED1B5", muted: "#8A7483", label: "Mulberry & Seafoam" },
  "denim-peach": { bg: "#1B2A3D", ink: "#FBF1E8", accent: "#F2A883", muted: "#7F93A8", label: "Denim & Peach" },
  "sandstone-navy": { bg: "#EADFC9", ink: "#1C2A44", accent: "#8C3B2A", muted: "#8A8574", label: "Sandstone & Navy" },
  "celadon-plum": { bg: "#DDE6D9", ink: "#2B1F33", accent: "#7A3E65", muted: "#7E8A7A", label: "Celadon & Plum" },
  "mist-garnet": { bg: "#E3E8EC", ink: "#2A1F26", accent: "#8E2F45", muted: "#7C8791", label: "Mist & Garnet" },
  "ocean-coral": { bg: "#12303A", ink: "#F2F7F6", accent: "#FF8E72", muted: "#6F929B", label: "Ocean & Coral" },
  "graphite-lemon": { bg: "#2B2D31", ink: "#F4F1E8", accent: "#E8D44D", muted: "#85878C", label: "Graphite & Lemon" },
  "espresso-sky": { bg: "#2A1F1A", ink: "#F5EFE8", accent: "#7FC4E8", muted: "#8F7F76", label: "Espresso & Sky" },
  "navy-lime": { bg: "#0F2238", ink: "#F3F6F8", accent: "#B6E35A", muted: "#6C8196", label: "Navy & Lime" },
  "carbon-orchid": { bg: "#1B1B1F", ink: "#F4F1F6", accent: "#C58CF2", muted: "#7C7886", label: "Carbon & Orchid" },
  "bone-teal": { bg: "#EFEBE2", ink: "#1C2A2B", accent: "#1F7A7A", muted: "#8A8F88", label: "Bone & Teal" },
  "dune-indigo": { bg: "#F1E7D3", ink: "#1B2250", accent: "#3B4BA8", muted: "#9A937F", label: "Dune & Indigo" },
  "peat-coral": { bg: "#2A211C", ink: "#F6EDE4", accent: "#E27D60", muted: "#8F7C6E", label: "Peat & Coral" },
  "fjord-amber": { bg: "#16303B", ink: "#EAF1F2", accent: "#F2A33A", muted: "#7E98A1", label: "Fjord & Amber" },
  "sable-aqua": { bg: "#1E1B18", ink: "#F4EFE6", accent: "#5CC8C2", muted: "#8A8378", label: "Sable & Aqua" },
  "bronze-ice": { bg: "#2B2118", ink: "#F2F0EA", accent: "#8FD3E8", muted: "#8E8478", label: "Bronze & Ice" },
  "cocoa-teal": { bg: "#2A1D1A", ink: "#F3EEE6", accent: "#5FC4B8", muted: "#8A7A72", label: "Cocoa & Teal" },
  "ash-vermilion": { bg: "#26282B", ink: "#F1EFEA", accent: "#E8643C", muted: "#85888D", label: "Ash & Vermilion" },
  "spruce-honey": { bg: "#14272A", ink: "#F4F0E6", accent: "#E9B949", muted: "#789094", label: "Spruce & Honey" },
  "moss-ivory": { bg: "#1F2A1E", ink: "#F6F2E4", accent: "#E2B8A0", muted: "#7F8E7B", label: "Moss & Ivory" },
  "pewter-saffron": { bg: "#23262B", ink: "#F3F1EC", accent: "#E9B44C", muted: "#868A92", label: "Pewter & Saffron" },
  "wine-pistachio": { bg: "#3B1522", ink: "#F7EDEF", accent: "#B7D68A", muted: "#9A7A84", label: "Wine & Pistachio" },
  "lilac-pine": { bg: "#E6DFEF", ink: "#1D2B25", accent: "#2F6B55", muted: "#857E90", label: "Lilac & Pine" },
  "chaste-01": { bg: "#172b1d", ink: "#ecf3ee", accent: "#de5ddf", muted: "#87a18f", label: "Chastity series 01" },
  "chaste-02": { bg: "#281933", ink: "#f0ecf3", accent: "#a0e458", muted: "#9687a1", label: "Chastity series 02" },
  "chaste-03": { bg: "#272411", ink: "#f3f2ec", accent: "#6265da", muted: "#a19e87", label: "Chastity series 03" },
  "chaste-04": { bg: "#19272a", ink: "#ecf2f3", accent: "#df9a5d", muted: "#879ca1", label: "Chastity series 04" },
  "chaste-05": { bg: "#321b27", ink: "#f3ecf0", accent: "#5ee458", muted: "#a18795", label: "Chastity series 05" },
  "chaste-06": { bg: "#172613", ink: "#eef3ec", accent: "#9862da", muted: "#8da187", label: "Chastity series 06" },
  "chaste-07": { bg: "#16152e", ink: "#edecf3", accent: "#dfd85d", muted: "#8887a1", label: "Chastity series 07" },
  "chaste-08": { bg: "#30231c", ink: "#f3efec", accent: "#58a7e4", muted: "#a19087", label: "Chastity series 08" },
  "chaste-09": { bg: "#14241e", ink: "#ecf3f1", accent: "#da626b", muted: "#87a197", label: "Chastity series 09" },
  "chaste-10": { bg: "#2b162c", ink: "#f3ecf3", accent: "#a9df5d", muted: "#9f87a1", label: "Chastity series 10" },
  "chaste-11": { bg: "#2f3518", ink: "#f2f3ec", accent: "#5865e4", muted: "#9ba187", label: "Chastity series 11" },
  "chaste-12": { bg: "#151c23", ink: "#ecf0f3", accent: "#da9262", muted: "#8794a1", label: "Chastity series 12" },
  "chaste-13": { bg: "#2b171b", ink: "#f3ecee", accent: "#5ddfd1", muted: "#a1878c", label: "Chastity series 13" },
  "chaste-14": { bg: "#19331b", ink: "#ecf3ed", accent: "#e458ae", muted: "#87a189", label: "Chastity series 14" },
  "chaste-15": { bg: "#191127", ink: "#efecf3", accent: "#dacb62", muted: "#9187a1", label: "Chastity series 15" },
  "chaste-16": { bg: "#2a2419", ink: "#f3f1ec", accent: "#5dafdf", muted: "#a19887", label: "Chastity series 16" },
  "chaste-17": { bg: "#1b3231", ink: "#ecf3f3", accent: "#e4586c", muted: "#87a1a0", label: "Chastity series 17" },
  "chaste-18": { bg: "#261321", ink: "#f3ecf1", accent: "#62da8c", muted: "#a1879a", label: "Chastity series 18" },
  "chaste-19": { bg: "#202e15", ink: "#eff3ec", accent: "#cb5ddf", muted: "#93a187", label: "Chastity series 19" },
  "chaste-20": { bg: "#1c2030", ink: "#ecedf3", accent: "#e48758", muted: "#878ba1", label: "Chastity series 20" },
  "chaste-21": { bg: "#241614", ink: "#f3edec", accent: "#62dac5", muted: "#a18a87", label: "Chastity series 21" },
  "chaste-22": { bg: "#162c1f", ink: "#ecf3ef", accent: "#df5db6", muted: "#87a192", label: "Chastity series 22" },
  "chaste-23": { bg: "#2c1835", ink: "#f1ecf3", accent: "#73e458", muted: "#9987a1", label: "Chastity series 23" },
  "chaste-24": { bg: "#232315", ink: "#f3f3ec", accent: "#8662da", muted: "#a1a187", label: "Chastity series 24" },
  "chaste-25": { bg: "#17252b", ink: "#ecf1f3", accent: "#df5d78", muted: "#8799a1", label: "Chastity series 25" },
  "chaste-26": { bg: "#331924", ink: "#f3ecef", accent: "#58e480", muted: "#a18792", label: "Chastity series 26" },
  "chaste-27": { bg: "#142711", ink: "#edf3ec", accent: "#c062da", muted: "#8aa187", label: "Chastity series 27" },
  "chaste-28": { bg: "#1b192a", ink: "#edecf3", accent: "#bcdf5d", muted: "#8b87a1", label: "Chastity series 28" },
  "chaste-29": { bg: "#32251b", ink: "#f3efec", accent: "#587ae4", muted: "#a19387", label: "Chastity series 29" },
  "chaste-30": { bg: "#132621", ink: "#ecf3f1", accent: "#da62bc", muted: "#87a19a", label: "Chastity series 30" },
  "chaste-31": { bg: "#2e152d", ink: "#f3ecf3", accent: "#7edf5d", muted: "#a187a0", label: "Chastity series 31" },
  "chaste-32": { bg: "#29301c", ink: "#f1f3ec", accent: "#7958e4", muted: "#98a187", label: "Chastity series 32" },
  "chaste-33": { bg: "#141a24", ink: "#eceff3", accent: "#daba62", muted: "#8791a1", label: "Chastity series 33" },
  "chaste-34": { bg: "#2c1618", ink: "#f3eced", accent: "#5dc2df", muted: "#a18789", label: "Chastity series 34" },
  "chaste-35": { bg: "#18351e", ink: "#ecf3ee", accent: "#bc58e4", muted: "#87a18d", label: "Chastity series 35" },
  "chaste-36": { bg: "#1c1523", ink: "#f0ecf3", accent: "#c2da62", muted: "#9487a1", label: "Chastity series 36" },
  "chaste-37": { bg: "#2b2717", ink: "#f3f2ec", accent: "#5d85df", muted: "#a19c87", label: "Chastity series 37" },
  "chaste-38": { bg: "#193133", ink: "#ecf2f3", accent: "#e47358", muted: "#879ea1", label: "Chastity series 38" },
  "chaste-39": { bg: "#27111f", ink: "#f3ecf1", accent: "#62dab4", muted: "#a18797", label: "Chastity series 39" },
  "chaste-40": { bg: "#1e2a19", ink: "#eff3ec", accent: "#745ddf", muted: "#8fa187", label: "Chastity series 40" },
  "chaste-41": { bg: "#1b1c32", ink: "#ecedf3", accent: "#e4b558", muted: "#8788a1", label: "Chastity series 41" },
  "chaste-42": { bg: "#261713", ink: "#f3eeec", accent: "#62c7da", muted: "#a18e87", label: "Chastity series 42" },
  "chaste-43": { bg: "#152e22", ink: "#ecf3f0", accent: "#df5d8b", muted: "#87a195", label: "Chastity series 43" },
  "chaste-44": { bg: "#2d1c30", ink: "#f2ecf3", accent: "#58e46c", muted: "#9d87a1", label: "Chastity series 44" },
  "chaste-45": { bg: "#222414", ink: "#f2f3ec", accent: "#628eda", muted: "#9da187", label: "Chastity series 45" },
  "chaste-46": { bg: "#16232c", ink: "#ecf0f3", accent: "#df6d5d", muted: "#8796a1", label: "Chastity series 46" },
  "chaste-47": { bg: "#351820", ink: "#f3ecee", accent: "#58e4ae", muted: "#a1878e", label: "Chastity series 47" },
  "chaste-48": { bg: "#152315", ink: "#ecf3ec", accent: "#da62cd", muted: "#87a187", label: "Chastity series 48" },
  "chaste-49": { bg: "#1d172b", ink: "#eeecf3", accent: "#91df5d", muted: "#8f87a1", label: "Chastity series 49" },
  "chaste-50": { bg: "#332919", ink: "#f3f0ec", accent: "#58d7e4", muted: "#a19687", label: "Chastity series 50" },
  "chaste-51": { bg: "#112724", ink: "#ecf3f2", accent: "#da6294", muted: "#87a19e", label: "Chastity series 51" },
  "chaste-52": { bg: "#2a1927", ink: "#f3ecf2", accent: "#5ddf67", muted: "#a1879c", label: "Chastity series 52" },
  "chaste-53": { bg: "#27321b", ink: "#f0f3ec", accent: "#a758e4", muted: "#95a187", label: "Chastity series 53" },
  "chaste-54": { bg: "#131726", ink: "#eceef3", accent: "#d3da62", muted: "#878da1", label: "Chastity series 54" },
  "chaste-55": { bg: "#2e1615", ink: "#f3edec", accent: "#5ddfa4", muted: "#a18887", label: "Chastity series 55" },
  "chaste-56": { bg: "#1c3023", ink: "#ecf3ef", accent: "#e458de", muted: "#87a190", label: "Chastity series 56" },
  "chaste-57": { bg: "#1e1424", ink: "#f1ecf3", accent: "#9ada62", muted: "#9787a1", label: "Chastity series 57" },
  "chaste-58": { bg: "#2c2b16", ink: "#f3f3ec", accent: "#605ddf", muted: "#a19f87", label: "Chastity series 58" },
  "chaste-59": { bg: "#182f35", ink: "#ecf2f3", accent: "#e4a058", muted: "#879ba1", label: "Chastity series 59" },
  "chaste-62": { bg: "#2a1b12", ink: "#f4eee8", accent: "#7fd1c6", muted: "#a39080", label: "Chastity series 62" },
  "chaste-63": { bg: "#13242a", ink: "#eef3f4", accent: "#e8b75c", muted: "#87a0a6", label: "Chastity series 63" },
  "chaste-64": { bg: "#241a2e", ink: "#f2eef5", accent: "#8fd9a8", muted: "#9d8cab", label: "Chastity series 64" },
  "chaste-65": { bg: "#1a2418", ink: "#f1f4ec", accent: "#f0a07a", muted: "#94a38a", label: "Chastity series 65" },
  "chaste-66": { bg: "#2b1620", ink: "#f6eef1", accent: "#7ec8e3", muted: "#a98a97", label: "Chastity series 66" },
  "chaste-67": { bg: "#16222b", ink: "#eef3f6", accent: "#e8c36a", muted: "#8aa0ad", label: "Chastity series 67" },
  "chaste-68": { bg: "#2a2416", ink: "#f6f2e8", accent: "#9fb8f0", muted: "#a89c80", label: "Chastity series 68" },
  "chaste-69": { bg: "#1b2420", ink: "#eef4f0", accent: "#e59ab0", muted: "#8fa398", label: "Chastity series 69" },
  "chaste-70": { bg: "#261c2e", ink: "#f3eef7", accent: "#d9c77a", muted: "#a094ad", label: "Chastity series 70" },
  "chaste-71": { bg: "#1a2430", ink: "#eef3f8", accent: "#e8b07a", muted: "#8e9fb0", label: "Chastity series 71" },
  "chaste-72": { bg: "#2b1f1c", ink: "#f6efe9", accent: "#8fd0c0", muted: "#a8978e", label: "Chastity series 72" },
  "chaste-73": { bg: "#1d2a22", ink: "#f0f5ee", accent: "#d98fa0", muted: "#92a89a", label: "Chastity series 73" },
  "chaste-74": { bg: "#2a2030", ink: "#f4eff7", accent: "#7fc6e0", muted: "#a395ad", label: "Chastity series 74" },
  "chaste-75": { bg: "#232a1c", ink: "#f2f4ea", accent: "#e0a35f", muted: "#9ba68f", label: "Chastity series 75" },
  "chaste-76": { bg: "#1c2733", ink: "#eef2f7", accent: "#c9a0e0", muted: "#8fa0b3", label: "Chastity series 76" },
  "chaste-77": { bg: "#2b2420", ink: "#f6f1ea", accent: "#8fd0b0", muted: "#a8998c", label: "Chastity series 77" },
  "chaste-78": { bg: "#1f2a2e", ink: "#eef3f4", accent: "#e0b36a", muted: "#8fa3a8", label: "Chastity series 78" },
  "chaste-79": { bg: "#2a2234", ink: "#f4eff8", accent: "#9fd8e0", muted: "#a699b3", label: "Chastity series 79" },
  "chaste-80": { bg: "#22302a", ink: "#f1f5ef", accent: "#d9c27a", muted: "#93a89a", label: "Chastity series 80" },
  "chaste-81": { bg: "#2d2530", ink: "#f6f0f2", accent: "#8fd0b4", muted: "#a898ad", label: "Chastity series 81" },
  "chaste-82": { bg: "#1f2b33", ink: "#eff4f7", accent: "#e0b985", muted: "#8fa5b3", label: "Chastity series 82" },
  "chaste-83": { bg: "#302a22", ink: "#f7f2ea", accent: "#9cc7a8", muted: "#b0a28c", label: "Chastity series 83" },
  "chaste-84": { bg: "#262c36", ink: "#f1f3f8", accent: "#d8b47a", muted: "#97a0b4", label: "Chastity series 84" },
  "chaste-85": { bg: "#2a3028", ink: "#f4f6ee", accent: "#c9a0b8", muted: "#9fae98", label: "Chastity series 85" },
  "chaste-86": { bg: "#2b2630", ink: "#f4f1f7", accent: "#e0c27a", muted: "#a79db4", label: "Chastity series 86" },
  "chaste-87": { bg: "#1f2d2e", ink: "#eef5f3", accent: "#e6a886", muted: "#93aba8", label: "Chastity series 87" },
  "chaste-88": { bg: "#2d2a22", ink: "#f6f2e8", accent: "#8fc4b4", muted: "#b0a78f", label: "Chastity series 88" },
  "chaste-89": { bg: "#262a38", ink: "#f0f2f8", accent: "#d9b36a", muted: "#9aa3b8", label: "Chastity series 89" },
  "chaste-91": { bg: "#202b2a", ink: "#f1f6f4", accent: "#d8b07a", muted: "#97aba6", label: "Chastity series 91" },
  "chaste-92": { bg: "#2c2530", ink: "#f5f1f4", accent: "#9fc7b0", muted: "#aa9bad", label: "Chastity series 92" },
  "chaste-93": { bg: "#1f2a33", ink: "#eef4f7", accent: "#e0b97d", muted: "#8fa5b3", label: "Chastity series 93" },
  "chaste-94": { bg: "#2b2822", ink: "#f6f2ea", accent: "#8fc1c9", muted: "#a8a091", label: "Chastity series 94" },
  "chaste-95": { bg: "#242b27", ink: "#f1f5f0", accent: "#d9a79a", muted: "#97a79d", label: "Chastity series 95" },
  "chaste-96": { bg: "#2a2433", ink: "#f4f1f8", accent: "#c9d48f", muted: "#a59db4", label: "Chastity series 96" },
  "chaste-97": { bg: "#22292f", ink: "#f2f5f7", accent: "#e0b97a", muted: "#9aa6ae", label: "Chastity series 97" },
  "chaste-98": { bg: "#2a2622", ink: "#f6f3ef", accent: "#8fc7c0", muted: "#aaa397", label: "Chastity series 98" },
  "chaste-99": { bg: "#1f2a2a", ink: "#eff5f4", accent: "#d9b08c", muted: "#92a6a4", label: "Chastity series 99" },
  "chaste-100": { bg: "#262a22", ink: "#f4f5ef", accent: "#c9b6e0", muted: "#9ea592", label: "Chastity series 100" },
  "chaste-101": { bg: "#2b2224", ink: "#f6f0f1", accent: "#9fd0b2", muted: "#aa979b", label: "Chastity series 101" },
  "chaste-102": { bg: "#1e2633", ink: "#eef2f7", accent: "#e0b96a", muted: "#97a3b6", label: "Chastity series 102" },
  "chaste-103": { bg: "#2a2419", ink: "#f6f2e9", accent: "#8ec5d6", muted: "#aaa08b", label: "Chastity series 103" },
  "chaste-104": { bg: "#132b2a", ink: "#eef7f4", accent: "#f0a988", muted: "#8fb0aa", label: "Chastity series 104" },
  "chaste-105": { bg: "#2b1c2c", ink: "#f8f0f7", accent: "#c3d67a", muted: "#ae98ad", label: "Chastity series 105" },
  "chaste-106": { bg: "#1d2a1a", ink: "#f4f8ee", accent: "#e9b4d0", muted: "#9aab90", label: "Chastity series 106" },
  "chaste-107": { bg: "#16223a", ink: "#eff3fb", accent: "#e8c872", muted: "#94a1bb", label: "Chastity series 107" },
  "chaste-108": { bg: "#2a1a1f", ink: "#faf1f3", accent: "#8fd3c6", muted: "#b1969d", label: "Chastity series 108" },
  "chaste-109": { bg: "#122a2c", ink: "#eef8f7", accent: "#f0a878", muted: "#8eabac", label: "Chastity series 109" },
  "chaste-110": { bg: "#17251a", ink: "#f1f7ee", accent: "#e8c46a", muted: "#94a892", label: "Chastity series 110" },
  "chaste-111": { bg: "#1d1b33", ink: "#f2f0fb", accent: "#89d5a8", muted: "#9e9abb", label: "Chastity series 111" },
  "chaste-90": { bg: "#2a2830", ink: "#f3f1f6", accent: "#cfa9a0", muted: "#a49cb0", label: "Chastity series 90" },
  "chaste-61": { bg: "#14262b", ink: "#eef3f2", accent: "#e9b44c", muted: "#86a09d", label: "Chastity series 61" },
  "chaste-60": { bg: "#23151c", ink: "#f3ecf0", accent: "#62da63", muted: "#a18794", label: "Chastity series 60" },
};
export const THEME_ORDER: ThemeKey[] = ["emerald-gold", "midnight-silver", "terracotta-cream", "plum-rose", "indigo-saffron", "sapphire-pearl", "garnet-amber", "obsidian-jade", "ivory-cobalt", "charcoal-copper", "amber-slate", "rosewood-mint", "azure-sand", "crimson-pewter", "olive-gold", "violet-ash", "teal-bronze", "maroon-linen", "cobalt-ember", "forest-blush", "onyx-turquoise", "clay-frost", "basalt-marigold", "linen-periwinkle", "umber-mauve", "aubergine-citrine", "byzantium-sage", "chalk-vermilion", "cerulean-honey", "slate-copper", "steel-blossom", "pine-lavender", "walnut-aqua", "ink-saffron-rose", "mulberry-seafoam", "denim-peach", "sandstone-navy", "celadon-plum", "lilac-pine", "mist-garnet", "ocean-coral", "graphite-lemon", "espresso-sky", "navy-lime", "carbon-orchid", "bone-teal", "dune-indigo", "peat-coral", "fjord-amber", "wine-pistachio", "sable-aqua", "pewter-saffron", "bronze-ice", "moss-ivory", "cocoa-teal", "ash-vermilion", "spruce-honey", "chaste-01", "chaste-02", "chaste-03", "chaste-04", "chaste-05", "chaste-06", "chaste-07", "chaste-08", "chaste-09", "chaste-10", "chaste-11", "chaste-12", "chaste-13", "chaste-14", "chaste-15", "chaste-16", "chaste-17", "chaste-18", "chaste-19", "chaste-20", "chaste-21", "chaste-22", "chaste-23", "chaste-24", "chaste-25", "chaste-26", "chaste-27", "chaste-28", "chaste-29", "chaste-30", "chaste-31", "chaste-32", "chaste-33", "chaste-34", "chaste-35", "chaste-36", "chaste-37", "chaste-38", "chaste-39", "chaste-40", "chaste-41", "chaste-42", "chaste-43", "chaste-44", "chaste-45", "chaste-46", "chaste-47", "chaste-48", "chaste-49", "chaste-50", "chaste-51", "chaste-52", "chaste-53", "chaste-54", "chaste-55", "chaste-56", "chaste-57", "chaste-58", "chaste-59", "chaste-60", "chaste-61", "chaste-62", "chaste-63", "chaste-64", "chaste-65", "chaste-66", "chaste-67", "chaste-68", "chaste-69", "chaste-70", "chaste-71", "chaste-72"];

const SANS = '"Helvetica Neue", Inter, Arial, system-ui, sans-serif';
// Font stacks, most-specific/best-shaped first, safe generic last.
const ARABIC = 'Amiri, "Traditional Arabic", "Arabic Typesetting", "Segoe UI", Tahoma, sans-serif';
const CHINESE = '"Microsoft YaHei", "Microsoft JhengHei", "SimSun", sans-serif';
const KOREAN = '"Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
const JAPANESE = '"Yu Gothic", "MS Gothic", "Meiryo", sans-serif';
// Thai added 2026-09-21. "Noto Sans Thai" listed first because that's what
// was actually installed and render-verified in the Linux sandbox this repo
// currently renders from (no Thai glyphs ship with the sandbox's base fonts,
// unlike Arabic/CJK which had working coverage out of the box - see the
// render notes for hadith-qudsi-34). "Leelawadee UI" and Tahoma are the
// Windows-native fallbacks for the project's own machine, per this file's
// usual convention, but were NOT the ones actually used to verify this glyph
// set - only Noto Sans Thai was. Re-verify with a real render if this ever
// runs somewhere Noto Sans Thai isn't installed.
const THAI = '"Noto Sans Thai", "Leelawadee UI", Tahoma, sans-serif';

export type LangCode = "ar" | "en" | "zh" | "ko" | "ja" | "ms" | "th" | "es";
export const LANG_META: Record<LangCode, { name: string; font: string; dir: "rtl" | "ltr"; sizePx: number; lineHeight: number }> = {
  ar: { name: "العربية", font: ARABIC, dir: "rtl", sizePx: 62, lineHeight: 1.65 },
  en: { name: "English", font: SANS, dir: "ltr", sizePx: 48, lineHeight: 1.4 },
  zh: { name: "中文", font: CHINESE, dir: "ltr", sizePx: 54, lineHeight: 1.75 },
  ko: { name: "한국어", font: KOREAN, dir: "ltr", sizePx: 44, lineHeight: 1.6 },
  ja: { name: "日本語", font: JAPANESE, dir: "ltr", sizePx: 46, lineHeight: 1.7 },
  // Malay is written in the Latin script (Rumi), so the standard sans stack
  // covers it fully - no separate font family or glyph-coverage risk like
  // the CJK/Arabic stacks above needed.
  ms: { name: "Bahasa Melayu", font: SANS, dir: "ltr", sizePx: 44, lineHeight: 1.5 },
  // Thai stacks tone marks and vowel signs above/below the base consonant
  // (similar risk profile to Arabic diacritics), and has no spaces between
  // words, so line-height needs the same kind of headroom CJK gets rather
  // than the tighter Latin value.
  th: { name: "ภาษาไทย", font: THAI, dir: "ltr", sizePx: 48, lineHeight: 1.75 },
  // Spanish added 2026-10-01 (Latin script, rides the SANS stack; accented
  // letters and inverted punctuation are covered by every stack member).
  es: { name: "Español", font: SANS, dir: "ltr", sizePx: 44, lineHeight: 1.5 },
};

export type CarouselSlideProps =
  | {
      kind: "cover";
      theme: ThemeKey;
      kicker: string; // e.g. "QURAN" or "HADITH"
      title: string; // e.g. surah name, or hadith collection name
      subtitle?: string; // e.g. "Surah Ash-Sharh, 94:5" or "Sahih al-Bukhari 1"
      slideNumber: number;
      slideTotal: number;
    }
  | {
      kind: "text";
      theme: ThemeKey;
      lang: LangCode;
      text: string;
      note?: string; // e.g. "Saheeh International" translator credit
      slideNumber: number;
      slideTotal: number;
      // Optional per-slide shrink for unusually long ayat (e.g. Ayat al-Kursi,
      // the last three ayat of Al-Baqarah) so the text fits the fixed 1080x1350
      // canvas instead of being cropped by the Frame's overflow:hidden. 1 =
      // the language's normal LANG_META size (default when omitted). Applies
      // to both fontSize and lineHeight so long text doesn't just get smaller
      // letters crammed at the same spacing.
      fontScale?: number;
    }
  | {
      kind: "citation";
      theme: ThemeKey;
      lines: string[]; // reference + attribution lines
      handle: string; // "@blankdiscussions"
      slideNumber: number;
      slideTotal: number;
    };

const W = 1080;
const H = 1350; // 4:5, the aspect Instagram's own carousel guidance favours for feed reach.

const Frame: React.FC<{ theme: ThemeKey; children: React.ReactNode }> = ({ theme, children }) => {
  const p = THEMES[theme];
  return (
    <div
      style={{
        width: W,
        height: H,
        background: p.bg,
        color: p.ink,
        position: "relative",
        display: "flex",
        flexDirection: "column",
        fontFamily: SANS,
        overflow: "hidden",
      }}
    >
      {/* A single geometric motif, not figurative imagery - deliberate given
          the content. A rotated square outline, offset per theme by reusing
          the theme's own accent colour, echoes the girih/geometric-pattern
          tradition without attempting an actual, easy-to-get-wrong tessellation. */}
      <div
        style={{
          position: "absolute", top: -120, right: -120, width: 360, height: 360,
          border: `2px solid ${p.accent}`, opacity: 0.35, transform: "rotate(20deg)",
        }}
      />
      <div
        style={{
          position: "absolute", bottom: -160, left: -160, width: 420, height: 420,
          border: `2px solid ${p.muted}`, opacity: 0.25, transform: "rotate(12deg)",
        }}
      />
      {children}
    </div>
  );
};

const Progress: React.FC<{ theme: ThemeKey; n: number; total: number }> = ({ theme, n, total }) => {
  const p = THEMES[theme];
  return (
    <div style={{ position: "absolute", bottom: 48, left: 64, right: 64, display: "flex", gap: 8 }}>
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          style={{
            flex: 1, height: 4, borderRadius: 2,
            background: i < n ? p.accent : p.muted, opacity: i < n ? 1 : 0.35,
          }}
        />
      ))}
    </div>
  );
};

const useAmiri = () => {
  const [h] = React.useState(() => delayRender("amiri"));
  React.useEffect(() => {
    const f = new FontFace("Amiri", `url(${staticFile("fonts/Amiri-Regular.ttf")})`);
    f.load().then((ff) => { document.fonts.add(ff); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

export const IslamicCarouselSlide: React.FC<CarouselSlideProps> = (props) => {
  useAmiri();
  const p = THEMES[props.theme];

  if (props.kind === "cover") {
    return (
      <Frame theme={props.theme}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 80px" }}>
          <div style={{ fontSize: 28, letterSpacing: 6, fontWeight: 700, color: p.accent, marginBottom: 28 }}>
            {props.kicker}
          </div>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.15, marginBottom: props.subtitle ? 20 : 0 }}>
            {props.title}
          </div>
          {props.subtitle ? (
            <div style={{ fontSize: 34, color: p.muted, fontWeight: 500 }}>{props.subtitle}</div>
          ) : null}
        </div>
        <Progress theme={props.theme} n={props.slideNumber} total={props.slideTotal} />
      </Frame>
    );
  }

  if (props.kind === "text") {
    const m = LANG_META[props.lang];
    const scale = props.fontScale ?? 1;
    return (
      <Frame theme={props.theme}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 76px" }}>
          <div style={{ fontSize: 24, letterSpacing: 4, fontWeight: 700, color: p.accent, marginBottom: 32, fontFamily: SANS }}>
            {m.name.toUpperCase()}
          </div>
          <div
            dir={m.dir}
            style={{
              fontFamily: m.font,
              fontSize: m.sizePx * scale,
              // Shrink line-height a bit more than font size at smaller scales -
              // otherwise a long ayah's extra line count still overflows even
              // once the glyphs themselves fit.
              lineHeight: scale < 1 ? m.lineHeight * (0.85 + 0.15 * scale) : m.lineHeight,
              fontWeight: props.lang === "en" ? 600 : 500,
              textAlign: m.dir === "rtl" ? "right" : "left",
            }}
          >
            {props.text}
          </div>
          {props.note ? (
            <div style={{ marginTop: 36, fontSize: 26, color: p.muted, fontFamily: SANS }}>{props.note}</div>
          ) : null}
        </div>
        <Progress theme={props.theme} n={props.slideNumber} total={props.slideTotal} />
      </Frame>
    );
  }

  // citation
  return (
    <Frame theme={props.theme}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 80px" }}>
        <div style={{ fontSize: 24, letterSpacing: 4, fontWeight: 700, color: p.accent, marginBottom: 28 }}>
          SOURCE
        </div>
        {props.lines.map((line, i) => (
          <div key={i} style={{ fontSize: 32, lineHeight: 1.6, color: i === 0 ? p.ink : p.muted, fontWeight: i === 0 ? 600 : 400 }}>
            {line}
          </div>
        ))}
        <div style={{ marginTop: 48, fontSize: 30, fontWeight: 700, color: p.accent }}>{props.handle}</div>
      </div>
      <Progress theme={props.theme} n={props.slideNumber} total={props.slideTotal} />
    </Frame>
  );
};

export const carouselSlideDefaults: CarouselSlideProps = {
  kind: "cover",
  theme: "emerald-gold",
  kicker: "QURAN",
  title: "Ash-Sharh",
  subtitle: "94:5",
  slideNumber: 1,
  slideTotal: 7,
};

export const CAROUSEL_W = W;
export const CAROUSEL_H = H;
