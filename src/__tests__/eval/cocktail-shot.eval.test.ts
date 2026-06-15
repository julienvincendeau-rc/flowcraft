/**
 * Cocktail-shot pattern eval suite — uses the real LLM (Vertex AI / Gemini).
 *
 * Verifies that the Director, guided by the cocktail-shot skill, resolves the
 * drink build correctly: right glass catalog key, rim treatment, citrus cut,
 * and subject_ref wiring when a glassware reference is on the canvas.
 *
 * Run:
 *   bun run test:eval
 *
 * Requires Google ADC credentials and PROJECT_ID / LOCATION env vars.
 * The glass-reference case additionally requires GLASSWARE_COUPETTE_URI
 * (a gs:// URI of the coupette reference photo, created by
 * scripts/ingest-glassware.ts) and is skipped without it.
 */

import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";

vi.mock("@/lib/config", () => ({
    config: {
        PROJECT_ID: process.env.PROJECT_ID ?? "",
        LOCATION: process.env.LOCATION ?? "global",
    },
}));

import { CanvasAgentRunner } from "../../lib/canvas/adk/runner";
import { MODELS } from "../../lib/constants";
import type { AgentInput, CanvasNode } from "../../lib/canvas/types";
import {
    criteria,
    runEval,
    printEvalResults,
    type EvalCase,
    type EvalCaseResult,
} from "./harness";

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const GLASSWARE_COUPETTE_URI = process.env.GLASSWARE_COUPETTE_URI ?? "";
const COUPETTE_ID = "canvas_glassware_coupette";

const coupetteNode: CanvasNode = {
    id: COUPETTE_ID,
    type: "canvas-image",
    position: { x: 0, y: 0 },
    data: {
        type: "canvas-image",
        label: "Glassware reference — Coupette (bistro coupe)",
        sourceUrl: GLASSWARE_COUPETTE_URI,
        mimeType: "image/jpeg",
        width: 1233,
        height: 1804,
        status: "ready",
    },
};

function baseInput(
    overrides: Partial<AgentInput> & { message: string },
): AgentInput {
    return {
        mode: "auto",
        model: MODELS.TEXT.GEMINI_3_5_FLASH,
        history: [],
        canvasNodes: [],
        ...overrides,
    };
}

// ─── Eval cases ───────────────────────────────────────────────────────────────

const evalCases: EvalCase[] = [
    {
        id: "cocktail__margarita_up",
        description:
            "Classic Margarita straight up: coupe-family glass, salt rim, lime",
        input: baseInput({
            message: "A classic Margarita packshot, straight up",
            canvasId: "eval-cocktail-margarita",
            userId: "eval-user",
        }),
        criteria: [
            criteria.noErrors(),
            criteria.hasPlan(),
            criteria.minStepsOfType("image", 1),
            criteria.promptMatches(/coupette|margarita-coupe/i, "glass_key"),
            criteria.promptMatches(/salt/i, "salt_rim"),
            criteria.promptMatches(/lime/i, "lime_citrus"),
            criteria.noSuggestedActions(),
        ],
        threshold: 0.85,
    },
    {
        id: "cocktail__three_serves_parallel",
        description:
            "Three classic serves → one independent image node per cocktail",
        input: baseInput({
            message:
                "The three classic serves: Margarita, Cosmopolitan and Sidecar, one packshot each",
            canvasId: "eval-cocktail-three-serves",
            userId: "eval-user",
        }),
        criteria: [
            criteria.noErrors(),
            criteria.minStepsOfType("image", 3),
            criteria.promptMatches(/margarita/i, "margarita"),
            criteria.promptMatches(/cosmopolitan/i, "cosmopolitan"),
            criteria.promptMatches(/sidecar/i, "sidecar"),
            criteria.noSuggestedActions(),
        ],
        threshold: 0.85,
    },
    ...(GLASSWARE_COUPETTE_URI
        ? [
              {
                  id: "cocktail__glass_ref_wired",
                  description:
                      "Glassware reference on canvas → wired via referenceNodeIds",
                  input: baseInput({
                      message:
                          "A Margarita in this exact glass, straight up, salt rim",
                      canvasNodes: [coupetteNode],
                      attachments: [
                          {
                              nodeId: COUPETTE_ID,
                              label: "Glassware reference — Coupette (bistro coupe)",
                              type: "canvas-image",
                          },
                      ],
                      canvasId: "eval-cocktail-glass-ref",
                      userId: "eval-user",
                  }),
                  criteria: [
                      criteria.noErrors(),
                      criteria.minStepsOfType("image", 1),
                      criteria.refNodeUsed(COUPETTE_ID),
                      criteria.noHallucinatedNodeIds([COUPETTE_ID]),
                      criteria.promptMatches(/salt/i, "salt_rim"),
                      criteria.noSuggestedActions(),
                  ],
                  threshold: 0.85,
              } satisfies EvalCase,
          ]
        : []),
];

// ─── Test suite ───────────────────────────────────────────────────────────────

const hasCredentials = !!process.env.PROJECT_ID;

describe.runIf(hasCredentials)("Canvas agent eval — cocktail-shot", () => {
    let runner: CanvasAgentRunner;
    const allResults: EvalCaseResult[] = [];

    beforeAll(() => {
        runner = new CanvasAgentRunner();
    });

    afterAll(() => {
        printEvalResults(allResults);
    });

    for (const c of evalCases) {
        it(`${c.id}: ${c.description}`, { timeout: 180_000 }, async () => {
            const [result] = await runEval(runner, [c]);
            allResults.push(result);

            expect(result.error).toBeUndefined();
            expect(
                result.meanScore,
                `overall score below threshold ${result.threshold} — failed criteria: ${result.criteriaResults
                    .filter((cr) => !cr.passed)
                    .map((cr) => cr.name)
                    .join(", ")}`,
            ).toBeGreaterThanOrEqual(result.threshold);
        });
    }
});
