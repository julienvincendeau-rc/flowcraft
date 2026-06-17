import { describe, it, expect, vi } from "vitest";
import type { Node } from "@xyflow/react";
import { executeImageNode } from "../../lib/nodes/image-node";
import { executeVideoNode } from "../../lib/nodes/video-node";
import type { ImageData, VideoData, ExecutionContext } from "../../lib/types";
import { STYLE_TEMPLATES } from "../../lib/style-templates";

// A built-in template resolves locally (no extra fetch), so the only call the
// mock sees is the generation request.
const TEMPLATE = STYLE_TEMPLATES[0];

// A minimal fetch mock that returns a successful JSON response.
function mockFetch(json: unknown) {
    return vi.fn(async () => ({
        ok: true,
        json: async () => json,
        text: async () => "",
    })) as unknown as typeof fetch;
}

function firstBody(fetchMock: typeof fetch): Record<string, unknown> {
    const calls = (fetchMock as unknown as { mock: { calls: unknown[][] } })
        .mock.calls;
    const options = calls[0][1] as { body: string };
    return JSON.parse(options.body);
}

const imageNode = (styleId?: string | null) =>
    ({
        id: "img1",
        data: {
            type: "image",
            name: "Image",
            prompt: "a cat",
            images: [],
            styleId,
        },
    }) as unknown as Node<ImageData>;

const videoNode = (styleId?: string | null) =>
    ({
        id: "vid1",
        data: {
            type: "video",
            name: "Video",
            prompt: "a dog",
            images: [],
            styleId,
        },
    }) as unknown as Node<VideoData>;

describe("per-node style injection into media nodes", () => {
    it("image node resolves its styleId to styleInstruction", async () => {
        const fetch = mockFetch({ imageUrl: "gs://x.png" });
        const ctx: ExecutionContext = { fetch };
        await executeImageNode(imageNode(TEMPLATE.id), {}, ctx);
        expect(firstBody(fetch).styleInstruction).toBe(TEMPLATE.content);
    });

    it("image node omits styleInstruction when the node has no style", async () => {
        const fetch = mockFetch({ imageUrl: "gs://x.png" });
        const ctx: ExecutionContext = { fetch };
        await executeImageNode(imageNode(null), {}, ctx);
        expect("styleInstruction" in firstBody(fetch)).toBe(false);
    });

    it("video node resolves its styleId to styleInstruction", async () => {
        const fetch = mockFetch({ videoUrl: "gs://v.mp4" });
        const ctx: ExecutionContext = { fetch };
        await executeVideoNode(videoNode(TEMPLATE.id), {}, ctx);
        expect(firstBody(fetch).styleInstruction).toBe(TEMPLATE.content);
    });

    it("video node omits styleInstruction when the node has no style", async () => {
        const fetch = mockFetch({ videoUrl: "gs://v.mp4" });
        const ctx: ExecutionContext = { fetch };
        await executeVideoNode(videoNode(null), {}, ctx);
        expect("styleInstruction" in firstBody(fetch)).toBe(false);
    });
});
