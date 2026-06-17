import { describe, it, expect, vi } from "vitest";
import type { Node } from "@xyflow/react";
import { executeSkillNode } from "../../lib/nodes/skill-node";
import type { SkillData, ExecutionContext } from "../../lib/types";

function mockFetch(json: unknown) {
    return vi.fn(async () => ({
        ok: true,
        json: async () => json,
        text: async () => "",
    })) as unknown as typeof fetch;
}

function firstCall(fetchMock: typeof fetch): {
    url: string;
    body: Record<string, unknown>;
} {
    const calls = (fetchMock as unknown as { mock: { calls: unknown[][] } })
        .mock.calls;
    return {
        url: calls[0][0] as string,
        body: JSON.parse((calls[0][1] as { body: string }).body),
    };
}

const cocktailNode = {
    id: "skill1",
    data: {
        type: "skill",
        name: "Skill",
        skill: "cocktail",
        glasswareKey: "coupette",
        intent: "Margarita on an orange background",
    },
} as unknown as Node<SkillData>;

describe("skill node executor", () => {
    it("calls /api/engineer-prompt with intent + skill + glass + style and returns prompt + references", async () => {
        const fetch = mockFetch({
            prompt: "ENGINEERED PROMPT",
            references: [{ url: "gs://glass.jpg", type: "image/jpeg" }],
        });
        const ctx: ExecutionContext = { fetch, activeStyleContent: "STYLE" };

        const out = await executeSkillNode(
            cocktailNode,
            { images: [{ url: "gs://ambiance.png", type: "image/png" }] },
            ctx,
        );

        const { url, body } = firstCall(fetch);
        expect(url).toBe("/api/engineer-prompt");
        expect(body.intent).toBe("Margarita on an orange background");
        expect(body.skill).toBe("cocktail");
        expect(body.glasswareKey).toBe("coupette");
        expect(body.styleInstruction).toBe("STYLE");
        // input reference images are forwarded to the engineer
        expect(body.references).toEqual([
            { url: "gs://ambiance.png", type: "image/png" },
        ]);
        // engineered prompt + resolved references are returned
        expect(out.prompt).toBe("ENGINEERED PROMPT");
        expect(out.references).toEqual([
            { url: "gs://glass.jpg", type: "image/jpeg" },
        ]);
    });

    it("falls back to the intent input edge when the node has no typed intent", async () => {
        const fetch = mockFetch({ prompt: "X", references: [] });
        const node = {
            id: "skill2",
            data: { type: "skill", name: "Skill", skill: "cocktail" },
        } as unknown as Node<SkillData>;

        await executeSkillNode(node, { intent: "from an upstream node" }, {
            fetch,
        } as ExecutionContext);

        expect(firstCall(fetch).body.intent).toBe("from an upstream node");
    });

    it("throws when no intent is available", async () => {
        const fetch = mockFetch({ prompt: "X", references: [] });
        const node = {
            id: "skill3",
            data: { type: "skill", name: "Skill", skill: "cocktail" },
        } as unknown as Node<SkillData>;

        await expect(
            executeSkillNode(node, {}, { fetch } as ExecutionContext),
        ).rejects.toThrow("No intent");
    });
});
