/**
 * Canonical glassware catalog — single source of truth for the cocktail-shot
 * pattern.
 *
 * Each entry maps a stable catalog `key` to its reference-photo filename and
 * display name. The keys here drive:
 *   - the `glasswareKey` enum on plan nodes (src/lib/canvas/adk/tools.ts),
 *   - the runtime reference-image lookup (`glasswareRef` below), which resolves
 *     "<GLASSWARE_REF_PREFIX>/<file>" from the shared reference bucket.
 *
 * The human/LLM-facing descriptions live in the cocktail-shot SKILL.md and the
 * image-generation `cocktail-photography.md` reference; this module is the
 * machine-readable index only.
 */

import { config } from "@/lib/config";

export interface GlasswareEntry {
    /** Stable catalog key — also the `glasswareKey` enum value. */
    key: string;
    /** Reference photo filename, resolved under GLASSWARE_REF_PREFIX. */
    file: string;
    /** Human-readable name. */
    displayName: string;
}

// Byte-identical source duplicates are intentionally absent:
// "Flute.jpg" == "Champagne glass.jpg", "Highball glass.jpg" == "Collins glass.jpg".
export const GLASSWARE: readonly GlasswareEntry[] = [
    {
        key: "coupette",
        file: "Coupette.jpg",
        displayName: "Coupette (bistro coupe)",
    },
    {
        key: "cocktail-coupe",
        file: "Cocktail glass.jpg",
        displayName: "Cocktail Coupe",
    },
    {
        key: "margarita-coupe",
        file: "Margarita_Glass.jpg",
        displayName: "Margarita Coupe",
    },
    {
        key: "nick-and-nora",
        file: "Nick and Nora.jpg",
        displayName: "Nick & Nora",
    },
    {
        key: "champagne-flute",
        file: "Champagne glass.jpg",
        displayName: "Champagne Flute",
    },
    { key: "wine-glass", file: "Wine glass.jpg", displayName: "Wine Glass" },
    {
        key: "highball-glass",
        file: "Highball.jpg",
        displayName: "Highball Glass (tapered)",
    },
    {
        key: "collins-glass",
        file: "Collins glass.jpg",
        displayName: "Collins Glass",
    },
    {
        key: "lowball-ribbed",
        file: "Lowball.jpg",
        displayName: "Ribbed Lowball",
    },
    {
        key: "lowball-faceted-wide",
        file: "Lowball_2.jpg",
        displayName: "Faceted Crystal Lowball (wide)",
    },
    {
        key: "lowball-faceted-tall",
        file: "Lowball_3.jpg",
        displayName: "Faceted Crystal Lowball (tall)",
    },
    {
        key: "lowball-classic-smooth",
        file: "Lowball_4.jpg",
        displayName: "Classic Smooth Lowball",
    },
    {
        key: "copper-mule-mug",
        file: "Mug.jpg",
        displayName: "Hammered Copper Mule Mug",
    },
    {
        key: "milkshake-mug",
        file: "Milkshake glass.jpg",
        displayName: "Milkshake Glass",
    },
    { key: "tiki-glass", file: "Tiki glass.jpg", displayName: "Tiki Glass" },
    {
        key: "shot-glass-crumpled",
        file: "Shot glass.jpg",
        displayName: "Crumpled Shot Glass",
    },
] as const;

/** All valid catalog keys, as a non-empty tuple for `z.enum`. */
export const GLASSWARE_KEYS = GLASSWARE.map((g) => g.key) as [
    string,
    ...string[],
];

/** Set of valid keys for O(1) validation. */
export const GLASSWARE_KEY_SET = new Set<string>(GLASSWARE_KEYS);

/** Look up a catalog entry by key. */
export function glasswareByKey(key: string): GlasswareEntry | undefined {
    return GLASSWARE.find((g) => g.key === key);
}

/** Best-effort MIME type from a reference photo's file extension. */
export function glasswareMimeFromFile(file: string): string {
    const ext = file.slice(file.lastIndexOf(".") + 1).toLowerCase();
    if (ext === "png") return "image/png";
    if (ext === "webp") return "image/webp";
    return "image/jpeg";
}

/**
 * Resolve a glasswareKey to its reference photo in the shared reference bucket
 * (GLASSWARE_REF_PREFIX). Single source of truth used by both the execution
 * engine (to attach the image) and the PromptEngineer (to know whether to emit
 * the LOCK-to-reference directive). Returns undefined when the bucket isn't
 * configured or the key is unknown — callers then fall back to a text-only
 * description.
 */
export function glasswareRef(
    key: string | undefined,
): { uri: string; mimeType: string } | undefined {
    if (!key) return undefined;
    const prefix = config.GLASSWARE_REF_PREFIX?.replace(/\/+$/, "");
    const entry = prefix ? glasswareByKey(key) : undefined;
    if (!prefix || !entry) return undefined;
    return {
        uri: `${prefix}/${entry.file}`,
        mimeType: glasswareMimeFromFile(entry.file),
    };
}
