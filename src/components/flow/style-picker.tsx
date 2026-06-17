"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, ChevronsUpDown, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StyleThumbnail } from "@/components/canvas/style-thumbnail";
import { STYLE_TEMPLATES } from "@/lib/style-templates";
import type { StyleDocument } from "@/lib/style-types";
import { cn } from "@/lib/utils";

/**
 * Controlled visual-style picker for a single media node. Lists the user's
 * saved styles and the built-in templates; the chosen style id is resolved to
 * creative-direction content at run time and prepended to the node's prompt.
 *
 * `compact` renders a small chip-sized trigger for the node's inline params
 * strip; the default renders a full-width trigger for the config panel.
 */
export function StylePicker({
    value,
    onChange,
    compact = false,
}: {
    value: string | null | undefined;
    onChange: (styleId: string | null) => void;
    compact?: boolean;
}) {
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
        if (!value) return null;
        const template = STYLE_TEMPLATES.find((t) => t.id === value);
        if (template)
            return {
                name: template.name,
                imageUri: template.referenceImageUris?.[0],
            };
        const userStyle = userStyles.find((s) => s.id === value);
        if (userStyle)
            return {
                name: userStyle.name,
                imageUri: userStyle.referenceImageUris?.[0],
            };
        return { name: "Style", imageUri: undefined };
    }, [value, userStyles]);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                {compact ? (
                    <Button
                        variant="outline"
                        size="sm"
                        className={cn(
                            "h-6 w-fit gap-1 rounded-md px-2 text-[10px] font-normal",
                            value && "text-primary",
                        )}
                    >
                        <Palette className="size-3" />
                        <span className="max-w-[80px] truncate">
                            {active?.name ?? "Style"}
                        </span>
                    </Button>
                ) : (
                    <Button
                        variant="outline"
                        className="w-full justify-between font-normal"
                    >
                        <span className="flex min-w-0 items-center gap-2">
                            <StyleThumbnail imageUri={active?.imageUri} />
                            <span className="truncate">
                                {active?.name ?? "No style"}
                            </span>
                        </span>
                        <ChevronsUpDown className="text-muted-foreground size-4 shrink-0" />
                    </Button>
                )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-64">
                {userStyles.length > 0 && (
                    <>
                        <DropdownMenuLabel className="text-xs">
                            My Styles
                        </DropdownMenuLabel>
                        {userStyles.map((s) => (
                            <DropdownMenuItem
                                key={s.id}
                                onClick={() => onChange(s.id)}
                                className="gap-3 py-2"
                            >
                                <div className="flex w-5 items-center justify-center">
                                    {value === s.id && (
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
                        onClick={() => onChange(t.id)}
                        className="gap-3 py-2"
                    >
                        <div className="flex w-5 items-center justify-center">
                            {value === t.id && <Check className="size-3.5" />}
                        </div>
                        <StyleThumbnail imageUri={t.referenceImageUris?.[0]} />
                        <span className="truncate">{t.name}</span>
                    </DropdownMenuItem>
                ))}
                {value && (
                    <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onClick={() => onChange(null)}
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
