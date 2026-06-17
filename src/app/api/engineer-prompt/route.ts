import { NextResponse } from "next/server";
import { withAuth, formatZodError } from "@/lib/utils/api";
import { EngineerPromptSchema } from "@/lib/schemas";
import { engineerSkillPrompt } from "@/lib/skills/engineer";
import logger from "@/app/logger";

export const POST = withAuth(async (req) => {
    try {
        const body = await req.json();
        const result = EngineerPromptSchema.safeParse(body);
        if (!result.success) {
            return NextResponse.json(
                {
                    error: "Validation failed",
                    details: formatZodError(result.error),
                },
                { status: 400 },
            );
        }

        const out = await engineerSkillPrompt(result.data);
        return NextResponse.json(out);
    } catch (error) {
        logger.error("[SERVER] Error engineering prompt:", error);
        return NextResponse.json(
            {
                error:
                    error instanceof Error
                        ? error.message
                        : "Failed to engineer prompt",
            },
            { status: 500 },
        );
    }
});
