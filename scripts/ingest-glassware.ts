/**
 * Ingest glassware reference photos into the asset library.
 *
 * Uploads each photo to GCS and creates a library asset tagged
 * `glassware` + the catalog key used by the cocktail-shot skill
 * (src/lib/canvas/adk/skills/patterns/cocktail-shot/SKILL.md).
 *
 * Usage:
 *   bun scripts/ingest-glassware.ts --user-id=<firestore-user-id> --dir=<path-to-glasses-folder>
 *
 * Requires .env.local (PROJECT_ID, GCS_STORAGE_URI, FIRESTORE_DATABASE_ID...) —
 * Bun loads it automatically. Idempotent: keys already present in the user's
 * library are skipped.
 */
import fs from "fs";
import path from "path";
import sharp from "sharp";
import { uploadFile } from "@/lib/storage";
import { libraryService } from "@/lib/services/library.service";

interface GlasswareEntry {
    file: string;
    key: string;
    displayName: string;
    family: string;
}

// Byte-identical duplicates are intentionally absent:
// "Flute.jpg" == "Champagne glass.jpg", "Highball glass.jpg" == "Collins glass.jpg".
const GLASSWARE: GlasswareEntry[] = [
    {
        file: "Coupette.jpg",
        key: "coupette",
        displayName: "Coupette (bistro coupe)",
        family: "coupe",
    },
    {
        file: "Cocktail glass.jpg",
        key: "cocktail-coupe",
        displayName: "Cocktail Coupe",
        family: "coupe",
    },
    {
        file: "Margarita_Glass.jpg",
        key: "margarita-coupe",
        displayName: "Margarita Coupe",
        family: "coupe",
    },
    {
        file: "Nick and Nora.jpg",
        key: "nick-and-nora",
        displayName: "Nick & Nora",
        family: "stemware",
    },
    {
        file: "Champagne glass.jpg",
        key: "champagne-flute",
        displayName: "Champagne Flute",
        family: "stemware",
    },
    {
        file: "Wine glass.jpg",
        key: "wine-glass",
        displayName: "Wine Glass",
        family: "stemware",
    },
    {
        file: "Highball.jpg",
        key: "highball-glass",
        displayName: "Highball Glass (tapered)",
        family: "highball",
    },
    {
        file: "Collins glass.jpg",
        key: "collins-glass",
        displayName: "Collins Glass",
        family: "highball",
    },
    {
        file: "Lowball.jpg",
        key: "lowball-ribbed",
        displayName: "Ribbed Lowball",
        family: "rocks",
    },
    {
        file: "Lowball_2.jpg",
        key: "lowball-faceted-wide",
        displayName: "Faceted Crystal Lowball (wide)",
        family: "rocks",
    },
    {
        file: "Lowball_3.jpg",
        key: "lowball-faceted-tall",
        displayName: "Faceted Crystal Lowball (tall)",
        family: "rocks",
    },
    {
        file: "Lowball_4.jpg",
        key: "lowball-classic-smooth",
        displayName: "Classic Smooth Lowball",
        family: "rocks",
    },
    {
        file: "Mug.jpg",
        key: "copper-mule-mug",
        displayName: "Hammered Copper Mule Mug",
        family: "mug",
    },
    {
        file: "Milkshake glass.jpg",
        key: "milkshake-mug",
        displayName: "Milkshake Glass",
        family: "mug",
    },
    {
        file: "Tiki glass.jpg",
        key: "tiki-glass",
        displayName: "Tiki Glass",
        family: "tiki",
    },
    {
        file: "Shot glass.jpg",
        key: "shot-glass-crumpled",
        displayName: "Crumpled Shot Glass",
        family: "shot",
    },
];

function parseArg(name: string): string | undefined {
    const prefix = `--${name}=`;
    const arg = process.argv.find((a) => a.startsWith(prefix));
    return arg?.slice(prefix.length);
}

// Canonical ratios used across the app (see ImageDataAspectRatioSchema in schemas.ts).
const CANONICAL_RATIOS: [string, number][] = [
    ["1:1", 1],
    ["2:3", 2 / 3],
    ["3:2", 3 / 2],
    ["3:4", 3 / 4],
    ["4:3", 4 / 3],
    ["9:16", 9 / 16],
    ["16:9", 16 / 9],
];

function toAspectRatio(width: number, height: number): string {
    const ratio = width / height;
    let best = CANONICAL_RATIOS[0];
    for (const candidate of CANONICAL_RATIOS) {
        if (Math.abs(candidate[1] - ratio) < Math.abs(best[1] - ratio)) {
            best = candidate;
        }
    }
    return best[0];
}

const MIME_BY_FORMAT: Record<string, { mime: string; ext: string }> = {
    jpeg: { mime: "image/jpeg", ext: "jpg" },
    png: { mime: "image/png", ext: "png" },
    webp: { mime: "image/webp", ext: "webp" },
};

async function listAllImageAssets(userId: string) {
    const all = [];
    let before: Date | undefined;
    for (;;) {
        const page = await libraryService.listAssets(userId, "image", {
            limit: 500,
            before,
        });
        all.push(...page);
        if (page.length < 500) return all;
        before = new Date(page[page.length - 1].createdAt);
    }
}

async function main() {
    const userId = parseArg("user-id");
    const dir = parseArg("dir");
    if (!userId || !dir) {
        console.error(
            "Usage: bun scripts/ingest-glassware.ts --user-id=<id> --dir=<glasses-folder>",
        );
        process.exit(1);
    }
    if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
        console.error(`Directory not found: ${dir}`);
        process.exit(1);
    }

    const existing = await listAllImageAssets(userId);
    const existingKeys = new Set(
        existing
            .filter((a) => a.tags.includes("glassware"))
            .flatMap((a) => a.tags)
            .filter((tag) => GLASSWARE.some((g) => g.key === tag)),
    );

    let created = 0;
    let skipped = 0;
    const missing: string[] = [];

    for (const entry of GLASSWARE) {
        if (existingKeys.has(entry.key)) {
            console.log(`skip   ${entry.key} (already in library)`);
            skipped++;
            continue;
        }

        const filePath = path.join(dir, entry.file);
        if (!fs.existsSync(filePath)) {
            console.warn(`MISSING ${entry.file}`);
            missing.push(entry.file);
            continue;
        }

        const buffer = fs.readFileSync(filePath);
        const meta = await sharp(buffer).metadata();
        const format = MIME_BY_FORMAT[meta.format ?? ""];
        if (!format) {
            throw new Error(
                `Unsupported image format "${meta.format}" for ${entry.file}`,
            );
        }
        const gcsUri = await uploadFile(
            buffer,
            `glassware/${userId}/${entry.key}.${format.ext}`,
            format.mime,
        );

        await libraryService.createAsset({
            userId,
            type: "image",
            gcsUri,
            mimeType: format.mime,
            width: meta.width,
            height: meta.height,
            aspectRatio:
                meta.width && meta.height
                    ? toAspectRatio(meta.width, meta.height)
                    : undefined,
            tags: ["glassware", entry.key, entry.family],
            provenance: {
                sourceType: "canvas",
                sourceId: "glassware-ingestion",
                sourceName: `Glassware reference — ${entry.displayName}`,
            },
        });
        console.log(`create ${entry.key} ← ${entry.file} (${gcsUri})`);
        created++;
    }

    console.log(
        `Done: ${created} created, ${skipped} skipped, ${missing.length} missing.`,
    );
    if (missing.length > 0) {
        console.error(`Missing source files: ${missing.join(", ")}`);
        process.exitCode = 1;
    }
}

main().catch((err) => {
    console.error("Ingestion failed:", err);
    process.exit(1);
});
