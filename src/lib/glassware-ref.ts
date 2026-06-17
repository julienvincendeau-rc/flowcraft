import { config } from "@/lib/config";
import { glasswareByKey, glasswareMimeFromFile } from "@/lib/glassware";

/**
 * Resolve a glasswareKey to its reference photo in the shared reference bucket
 * (GLASSWARE_REF_PREFIX). Single source of truth used by the execution engine
 * (to attach the image) and the prompt engineers. Returns undefined when the
 * bucket isn't configured or the key is unknown — callers fall back to text.
 *
 * Server-only: reads env config. Kept out of ./glassware so the catalog stays
 * importable from client components.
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
