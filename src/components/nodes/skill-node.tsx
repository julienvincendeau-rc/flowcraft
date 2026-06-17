"use client";

import type React from "react";
import { memo, useState, useCallback } from "react";
import { Handle, Position, type NodeProps, type Node } from "@xyflow/react";
import { Wand2 } from "lucide-react";
import type { SkillData } from "@/lib/types";
import { useFlowStore } from "@/lib/store/use-flow-store";
import { useFlowExecution } from "@/hooks/use-flow-execution";
import { useSyncedState } from "@/hooks/use-synced-state";
import { NodeTitle } from "@/components/nodes/node-title";
import { NodeActionBar } from "@/components/nodes/node-action-bar";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { FLOW_SKILLS, flowSkillByKey } from "@/lib/skills/flow-skills";
import { GLASSWARE } from "@/lib/glassware";
import { cn } from "@/lib/utils";

export const SkillNode = memo(
    ({ data, selected, id }: NodeProps<Node<SkillData>>) => {
        const updateNodeData = useFlowStore((state) => state.updateNodeData);
        const deleteNode = useFlowStore((state) => state.deleteNode);
        const { executeNode, runFromNode } = useFlowExecution();
        const [isHovered, setIsHovered] = useState(false);
        const [localIntent, setLocalIntent] = useSyncedState(data.intent ?? "");

        const skill = flowSkillByKey(data.skill);

        const handleIntentChange = useCallback(
            (e: React.ChangeEvent<HTMLTextAreaElement>) => {
                setLocalIntent(e.target.value);
                updateNodeData(id, { intent: e.target.value });
            },
            [id, setLocalIntent, updateNodeData],
        );

        return (
            <div
                className={cn(
                    "bg-card relative w-64 rounded-lg border px-3 py-2 shadow-sm",
                    selected
                        ? "border-primary ring-primary ring-1"
                        : "border-border",
                )}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                <NodeActionBar
                    isVisible={selected || isHovered || data.executing}
                    onGenerate={() => executeNode(id)}
                    onRunFromHere={() => runFromNode(id)}
                    onDelete={() => deleteNode(id)}
                    isExecuting={data.executing}
                />

                {/* Header */}
                <div className="mb-2 flex items-center gap-2">
                    <Wand2 className="size-4 shrink-0 text-violet-500" />
                    <NodeTitle
                        name={data.name}
                        onRename={(name) => updateNodeData(id, { name })}
                        className="text-foreground flex-1 text-sm"
                    />
                </div>

                {/* Skill + skill-specific config */}
                <div className="flex flex-col gap-1.5">
                    <Select
                        value={data.skill}
                        onValueChange={(value) =>
                            updateNodeData(id, { skill: value })
                        }
                    >
                        <SelectTrigger
                            size="sm"
                            className="h-7 w-full rounded-md px-2 text-xs"
                        >
                            <SelectValue placeholder="Skill" />
                        </SelectTrigger>
                        <SelectContent>
                            {FLOW_SKILLS.map((s) => (
                                <SelectItem key={s.key} value={s.key}>
                                    {s.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {skill?.usesGlassware && (
                        <Select
                            value={data.glasswareKey ?? ""}
                            onValueChange={(value) =>
                                updateNodeData(id, { glasswareKey: value })
                            }
                        >
                            <SelectTrigger
                                size="sm"
                                className="h-7 w-full rounded-md px-2 text-xs"
                            >
                                <SelectValue placeholder="Glass…" />
                            </SelectTrigger>
                            <SelectContent>
                                {GLASSWARE.map((g) => (
                                    <SelectItem key={g.key} value={g.key}>
                                        {g.displayName}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}

                    <textarea
                        value={localIntent}
                        onChange={handleIntentChange}
                        placeholder="Describe what you want… (or wire an intent)"
                        rows={2}
                        className="nowheel nopan nodrag border-border bg-background text-foreground placeholder:text-muted-foreground w-full resize-none rounded-md border px-2 py-1 text-xs outline-none"
                    />
                    {data.error && (
                        <p className="text-destructive text-[10px]">
                            {data.error}
                        </p>
                    )}
                </div>

                {/* Input handles (left) */}
                <div
                    className="text-muted-foreground absolute right-full mr-3 text-right text-[10px] font-medium whitespace-nowrap"
                    style={{ top: "35%", transform: "translateY(-50%)" }}
                >
                    Intent
                </div>
                <Handle
                    type="target"
                    position={Position.Left}
                    id="intent-input"
                    className="!bg-purple-500"
                    style={{ top: "35%" }}
                />
                <div
                    className="text-muted-foreground absolute right-full mr-3 text-right text-[10px] font-medium whitespace-nowrap"
                    style={{ top: "65%", transform: "translateY(-50%)" }}
                >
                    Ref.
                </div>
                <Handle
                    type="target"
                    position={Position.Left}
                    id="reference-input"
                    className="!bg-green-500"
                    style={{ top: "65%" }}
                />

                {/* Output handles (right) */}
                <div
                    className="text-muted-foreground absolute left-full ml-3 text-left text-[10px] font-medium whitespace-nowrap"
                    style={{ top: "35%", transform: "translateY(-50%)" }}
                >
                    Prompt
                </div>
                <Handle
                    type="source"
                    position={Position.Right}
                    id="prompt-output"
                    className="!bg-purple-500"
                    style={{ top: "35%" }}
                />
                <div
                    className="text-muted-foreground absolute left-full ml-3 text-left text-[10px] font-medium whitespace-nowrap"
                    style={{ top: "65%", transform: "translateY(-50%)" }}
                >
                    Ref.
                </div>
                <Handle
                    type="source"
                    position={Position.Right}
                    id="references-output"
                    className="!bg-green-500"
                    style={{ top: "65%" }}
                />
            </div>
        );
    },
    (prevProps, nextProps) =>
        prevProps.id === nextProps.id &&
        prevProps.selected === nextProps.selected &&
        prevProps.data === nextProps.data,
);

SkillNode.displayName = "SkillNode";
