/**
 * Skills exposed by the Flow "Skill" node. A flow skill brings an agent-grade
 * prompt-engineering capability into the deterministic flow graph: it turns a
 * loose intent into a structured, skill-compliant prompt and resolves the
 * reference images the skill needs (e.g. the glass photo for cocktails).
 *
 * Skills are code-defined (authored by developers), mirroring the Canvas
 * primitive skills under src/lib/canvas/adk/skills/primitives/.
 */
export interface FlowSkill {
    /** Stable key — stored on the node and sent to /api/engineer-prompt. */
    key: string;
    name: string;
    description: string;
    /** Primitive skill doc the engineer loads (under skills/primitives/<dir>). */
    primitive: string;
    /** Whether this skill resolves a glassware reference photo (cocktail). */
    usesGlassware?: boolean;
}

export const FLOW_SKILLS: readonly FlowSkill[] = [
    {
        key: "cocktail",
        name: "Cocktail packshot",
        description:
            "Brand-accurate cocktail prompt (glass, rim, garnish, liquid) + the chosen glass reference photo.",
        primitive: "image-generation",
        usesGlassware: true,
    },
];

export function flowSkillByKey(key: string): FlowSkill | undefined {
    return FLOW_SKILLS.find((s) => s.key === key);
}

/** Non-empty tuple of keys for z.enum, if needed. */
export const FLOW_SKILL_KEYS = FLOW_SKILLS.map((s) => s.key) as [
    string,
    ...string[],
];
