import { STYLE_TEMPLATES } from "./style-templates";

/**
 * Resolve a style id to its creative-direction content. Built-in templates
 * resolve locally; user styles are fetched from /api/styles/[id]. Returns
 * undefined when no style is set or it can't be resolved (→ no styling).
 */
export async function resolveStyleContent(
    styleId: string | null | undefined,
    fetcher: typeof fetch = fetch,
): Promise<string | undefined> {
    if (!styleId) return undefined;

    const template = STYLE_TEMPLATES.find((t) => t.id === styleId);
    if (template) return template.content;

    try {
        const res = await fetcher(`/api/styles/${styleId}`);
        if (!res.ok) return undefined;
        const style = (await res.json()) as { content?: string };
        return style.content || undefined;
    } catch {
        return undefined;
    }
}
