import { z } from "zod";

const envSchema = z.object({
    PROJECT_ID: z.string().min(1, "PROJECT_ID is required"),
    LOCATION: z.string().default("global"),
    GCS_STORAGE_URI: z
        .string()
        .startsWith("gs://", "GCS_STORAGE_URI must start with gs://"),
    // gs:// prefix of the shared bucket of glassware reference photos
    // (e.g. gs://<bucket>/glasses). The cocktail-shot pattern resolves
    // glasswareKey → "<prefix>/<file>". When unset, glassware falls back to a
    // text-only description.
    GLASSWARE_REF_PREFIX: z
        .string()
        .startsWith("gs://", "GLASSWARE_REF_PREFIX must start with gs://")
        .optional(),
    FIRESTORE_DATABASE_ID: z.string().optional(),
    AUTH_GOOGLE_ID: z.string().min(1, "AUTH_GOOGLE_ID is required"),
    AUTH_GOOGLE_SECRET: z.string().min(1, "AUTH_GOOGLE_SECRET is required"),
    LOG_LEVEL: z.enum(["error", "warn", "info", "debug"]).default("info"),
    ADMIN_EMAILS: z.string().default(""), // Comma-separated list
});

const _env = envSchema.safeParse({
    PROJECT_ID: process.env.PROJECT_ID,
    LOCATION: process.env.LOCATION,
    GCS_STORAGE_URI: process.env.GCS_STORAGE_URI,
    GLASSWARE_REF_PREFIX: process.env.GLASSWARE_REF_PREFIX,
    FIRESTORE_DATABASE_ID: process.env.FIRESTORE_DATABASE_ID,
    AUTH_GOOGLE_ID: process.env.AUTH_GOOGLE_ID,
    AUTH_GOOGLE_SECRET: process.env.AUTH_GOOGLE_SECRET,
    LOG_LEVEL: process.env.LOG_LEVEL,
    ADMIN_EMAILS: process.env.ADMIN_EMAILS,
});

const isBuildTime =
    process.env.SKIP_ENV_VALIDATION === "1" || process.env.NODE_ENV === "test";

if (!_env.success) {
    if (isBuildTime) {
        console.warn(
            "⚠️  Skipping environment variable validation during build/test.",
        );
    } else {
        console.error("❌ Invalid environment variables:", _env.error.format());
        throw new Error("Invalid environment variables");
    }
}

export const config = _env.success
    ? _env.data
    : ({} as z.infer<typeof envSchema>);
