import fs from "fs";
import path from "path";
import logger from "@/app/logger";
import { MODELS } from "@/lib/constants";
import { geminiService } from "@/lib/services/gemini.service";
import { glasswareByKey } from "@/lib/glassware";
import { glasswareRef } from "@/lib/glassware-ref";
import { INSTRUCTION } from "@/lib/canvas/adk/prompt-engineer";
import { flowSkillByKey } from "./flow-skills";

const PRIMITIVES_DIR = path.join(
    process.cwd(),
    "src/lib/canvas/adk/skills/primitives",
);

const skillDocCache = new Map<string, string>();

/** Load a primitive skill's SKILL.md + its references/*.md (server-side). */
function loadPrimitive(name: string): string {
    if (skillDocCache.has(name)) return skillDocCache.get(name)!;
    const dir = path.join(PRIMITIVES_DIR, name);
    try {
        const parts: string[] = [
            fs.readFileSync(path.join(dir, "SKILL.md"), "utf-8"),
        ];
        const refDir = path.join(dir, "references");
        if (fs.existsSync(refDir)) {
            for (const file of fs.readdirSync(refDir).sort()) {
                if (file.endsWith(".md")) {
                    parts.push(
                        fs.readFileSync(path.join(refDir, file), "utf-8"),
                    );
                }
            }
        }
        const content = parts.join("\n\n---\n\n");
        skillDocCache.set(name, content);
        return content;
    } catch {
        logger.warn(`[SkillEngineer] Could not load primitive: ${name}`);
        return "";
    }
}

export interface SkillReference {
    url: string;
    type: string;
}

export interface EngineerResult {
    prompt: string;
    references: SkillReference[];
}

export interface EngineerOptions {
    intent: string;
    skill: string;
    glasswareKey?: string;
    references?: SkillReference[];
    styleInstruction?: string;
}

/**
 * Turn a loose intent into a structured, skill-compliant image prompt and
 * resolve the skill's reference images (e.g. the glassware photo). The returned
 * references are ordered to match the @ImageN anchors used in the prompt
 * (skill-resolved refs first, then user-provided refs).
 */
export async function engineerSkillPrompt(
    opts: EngineerOptions,
): Promise<EngineerResult> {
    const {
        intent,
        skill: skillKey,
        glasswareKey,
        references = [],
        styleInstruction,
    } = opts;

    const skill = flowSkillByKey(skillKey);

    // Resolve the glassware photo up front so EVERY return path (including the
    // unknown-skill and missing-doc fallbacks) carries it in the references
    // output, matching the @ImageN order described in the prompt.
    const usesGlass = skill ? !!skill.usesGlassware : true;
    const glass =
        usesGlass && glasswareKey ? glasswareRef(glasswareKey) : undefined;
    const glassName = glasswareKey
        ? (glasswareByKey(glasswareKey)?.displayName ?? glasswareKey)
        : undefined;
    const orderedRefs: SkillReference[] = [
        ...(glass ? [{ url: glass.uri, type: glass.mimeType }] : []),
        ...references,
    ];

    if (!skill) {
        logger.warn(`[SkillEngineer] Unknown skill "${skillKey}"`);
        return { prompt: intent, references: orderedRefs };
    }

    const skillContent = loadPrimitive(skill.primitive);
    if (!skillContent) return { prompt: intent, references: orderedRefs };

    const lines: string[] = [];
    lines.push("SKILL SPECIFICATION:");
    lines.push(skillContent);
    lines.push("---");
    lines.push(`GENERATION INTENT: ${intent}`);
    lines.push("MEDIA TYPE: image");

    // Describe the reference images in the SAME order they are sent downstream.
    const refLines: string[] = [];
    let idx = 1;
    if (glass && glassName) {
        refLines.push(
            `- @Image${idx} = reference PHOTO of the "${glassName}" glass. LOCK the glass to it: keep its exact silhouette, proportions, wall thickness, and rim profile; do not alter the glass shape. Recalculate all lighting and reflections for the scene — never copy them from this photo.`,
        );
        idx++;
    }
    for (let i = 0; i < references.length; i++) {
        refLines.push(
            `- @Image${idx} = user-provided reference image (ambiance / brand). Adopt relevant palette and mood; do not copy it verbatim.`,
        );
        idx++;
    }
    if (refLines.length > 0) {
        lines.push(
            "REFERENCE IMAGES (provided to the image model in this exact order — anchor @ImageN accordingly):",
        );
        lines.push(...refLines);
    }

    // Glass selected but no reference photo available — describe from morphology.
    if (skill.usesGlassware && glasswareKey && !glass && glassName) {
        lines.push(
            `GLASS (no reference photo available): describe the "${glassName}" glass precisely from its morphology in the skill's glassware catalog.`,
        );
    }

    if (styleInstruction) {
        lines.push("ACTIVE STYLE:");
        lines.push(styleInstruction);
    }

    lines.push("");
    lines.push("Write the structured prompt now.");

    try {
        const text = await geminiService.generateText({
            model: MODELS.TEXT.GEMINI_3_5_FLASH,
            prompts: [lines.join("\n")],
            systemInstruction: INSTRUCTION,
            thinkingLevel: "MINIMAL",
        });
        return { prompt: text.trim() || intent, references: orderedRefs };
    } catch (err) {
        logger.error("[SkillEngineer] Failed to engineer prompt:", err);
        return { prompt: intent, references: orderedRefs };
    }
}
