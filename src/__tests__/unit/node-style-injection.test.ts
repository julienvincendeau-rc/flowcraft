import { describe, it, expect, vi } from "vitest";
import type { Node } from "@xyflow/react";
import { executeImageNode } from "../../lib/nodes/image-node";
import { executeVideoNode } from "../../lib/nodes/video-node";
import type { ImageData, VideoData, ExecutionContext } from "../../lib/types";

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

const imageNode = {
    id: "img1",
    data: { type: "image", name: "Image", prompt: "a cat", images: [] },
} as unknown as Node<ImageData>;

const videoNode = {
    id: "vid1",
    data: { type: "video", name: "Video", prompt: "a dog", images: [] },
} as unknown as Node<VideoData>;

describe("flow style injection into media nodes", () => {
    it("image node forwards activeStyleContent as systemInstruction", async () => {
        const fetch = mockFetch({ imageUrl: "gs://x.png" });
        const ctx: ExecutionContext = { fetch, activeStyleContent: "STYLE" };
        await executeImageNode(imageNode, {}, ctx);
        expect(firstBody(fetch).systemInstruction).toBe("STYLE");
    });

    it("image node omits systemInstruction when no style is active", async () => {
        const fetch = mockFetch({ imageUrl: "gs://x.png" });
        const ctx: ExecutionContext = { fetch };
        await executeImageNode(imageNode, {}, ctx);
        expect("systemInstruction" in firstBody(fetch)).toBe(false);
    });

    it("video node forwards activeStyleContent as styleInstruction", async () => {
        const fetch = mockFetch({ videoUrl: "gs://v.mp4" });
        const ctx: ExecutionContext = { fetch, activeStyleContent: "STYLE" };
        await executeVideoNode(videoNode, {}, ctx);
        expect(firstBody(fetch).styleInstruction).toBe("STYLE");
    });

    it("video node omits styleInstruction when no style is active", async () => {
        const fetch = mockFetch({ videoUrl: "gs://v.mp4" });
        const ctx: ExecutionContext = { fetch };
        await executeVideoNode(videoNode, {}, ctx);
        expect("styleInstruction" in firstBody(fetch)).toBe(false);
    });
});
