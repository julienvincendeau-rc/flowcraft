"use client";

import { useEffect, useMemo, useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { StyleThumbnail } from "@/components/canvas/style-thumbnail";
import { STYLE_TEMPLATES } from "@/lib/style-templates";
import { useFlowStore } from "@/lib/store/use-flow-store";
import type { StyleDocument } from "@/lib/style-types";
import { cn } from "@/lib/utils";

/**
 * Flow-level visual style picker. Sets the flow's activeStyleId in the store
 * (persisted on autosave); the resolved style content is injected as a
 * systemInstruction to every image/video node when the flow runs.
 */
export function FlowStyleSelector() {
    const activeStyleId = useFlowStore((s) => s.activeStyleId);
    const setActiveStyleId = useFlowStore((s) => s.setActiveStyleId);
    const [userStyles, setUserStyles] = useState<StyleDocument[]>([]);

    useEffect(() => {
        void fetch("/api/styles")
            .then((r) => (r.ok ? r.json() : Promise.reject()))
            .then((data: { styles?: StyleDocument[] }) =>
                setUserStyles(data.styles ?? []),
            )
            .catch(() => {});
    }, []);

    const active = useMemo(() => {
        if (!activeStyleId) return null;
        const template = STYLE_TEMPLATES.find((t) => t.id === activeStyleId);
        if (template)
            return {
                name: template.name,
                imageUri: template.referenceImageUris?.[0],
            };
        const userStyle = userStyles.find((s) => s.id === activeStyleId);
        if (userStyle)
            return {
                name: userStyle.name,
                imageUri: userStyle.referenceImageUris?.[0],
            };
        return { name: "Style", imageUri: undefined };
    }, [activeStyleId, userStyles]);

    return (
        <DropdownMenu>
            <TooltipProvider delayDuration={300}>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                size="sm"
                                className={cn(
                                    "h-9 gap-2 px-2 text-xs",
                                    activeStyleId
                                        ? "text-violet-600 dark:text-violet-400"
                                        : "",
                                )}
                            >
                                <StyleThumbnail imageUri={active?.imageUri} />
                                <span className="max-w-[120px] truncate">
                                    {active?.name ?? "Style"}
                                </span>
                            </Button>
                        </DropdownMenuTrigger>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                        Visual style applied to image &amp; video nodes
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
            <DropdownMenuContent align="end" className="w-64">
                {userStyles.length > 0 && (
                    <>
                        <DropdownMenuLabel className="text-xs">
                            My Styles
                        </DropdownMenuLabel>
                        {userStyles.map((s) => (
                            <DropdownMenuItem
                                key={s.id}
                                onClick={() => setActiveStyleId(s.id)}
                                className="gap-3 py-2"
                            >
                                <div className="flex w-5 items-center justify-center">
                                    {activeStyleId === s.id && (
                                        <Check className="size-3.5" />
                                    )}
                                </div>
                                <StyleThumbnail
                                    imageUri={s.referenceImageUris?.[0]}
                                />
                                <span className="truncate">{s.name}</span>
                            </DropdownMenuItem>
                        ))}
                        <DropdownMenuSeparator />
                    </>
                )}
                <DropdownMenuLabel className="text-xs">
                    Templates
                </DropdownMenuLabel>
                {STYLE_TEMPLATES.map((t) => (
                    <DropdownMenuItem
                        key={t.id}
                        onClick={() => setActiveStyleId(t.id)}
                        className="gap-3 py-2"
                    >
                        <div className="flex w-5 items-center justify-center">
                            {activeStyleId === t.id && (
                                <Check className="size-3.5" />
                            )}
                        </div>
                        <StyleThumbnail imageUri={t.referenceImageUris?.[0]} />
                        <span className="truncate">{t.name}</span>
                    </DropdownMenuItem>
                ))}
                {activeStyleId && (
                    <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onClick={() => setActiveStyleId(null)}
                            className="text-muted-foreground"
                        >
                            Clear style
                        </DropdownMenuItem>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
