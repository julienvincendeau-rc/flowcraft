import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import {
    GLASSWARE,
    GLASSWARE_KEYS,
    GLASSWARE_KEY_SET,
} from "../../lib/glassware";

const SKILL_MD = path.join(
    process.cwd(),
    "src/lib/canvas/adk/skills/patterns/cocktail-shot/SKILL.md",
);

describe("glassware catalog", () => {
    it("has unique keys", () => {
        const keys = GLASSWARE.map((g) => g.key);
        expect(new Set(keys).size).toBe(keys.length);
    });

    it("has unique source files", () => {
        const files = GLASSWARE.map((g) => g.file);
        expect(new Set(files).size).toBe(files.length);
    });

    it("exposes a non-empty key tuple and matching set", () => {
        expect(GLASSWARE_KEYS.length).toBe(GLASSWARE.length);
        expect(GLASSWARE_KEY_SET.size).toBe(GLASSWARE.length);
        for (const g of GLASSWARE) {
            expect(GLASSWARE_KEY_SET.has(g.key)).toBe(true);
        }
    });

    it("uses kebab-case keys", () => {
        for (const g of GLASSWARE) {
            expect(g.key).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
        }
    });

    // Drift guard: every code key must appear in the SKILL.md catalog table the
    // Director reads, so the Zod enum and the documented catalog never diverge.
    it("matches the cocktail-shot SKILL.md catalog table", () => {
        const md = fs.readFileSync(SKILL_MD, "utf-8");
        for (const g of GLASSWARE) {
            expect(md).toContain(`\`${g.key}\``);
        }
    });
});
