import logger from "@/app/logger";
import { Node } from "@xyflow/react";
import {
    SkillData,
    NodeInputs,
    NodeDefinition,
    ExecutionContext,
} from "../types";
import { executeNodeApiCall } from "./shared/execute-api-call";
import { getSourceValue, buildFileValues } from "./shared/node-helpers";
import { FLOW_SKILLS } from "@/lib/skills/flow-skills";

interface SkillInputs {
    intent?: string;
    images?: { url: string; type: string }[];
}

export async function executeSkillNode(
    node: Node<SkillData>,
    inputs: SkillInputs,
    context?: ExecutionContext,
): Promise<Partial<SkillData>> {
    const intent = node.data.intent || inputs.intent || "";
    if (!intent) {
        throw new Error("No intent available for skill node");
    }

    logger.info(
        `[Executor] Engineering prompt with skill "${node.data.skill}"`,
    );

    const data = await executeNodeApiCall<{
        prompt: string;
        references: { url: string; type: string }[];
    }>(
        "/api/engineer-prompt",
        {
            intent,
            skill: node.data.skill,
            glasswareKey: node.data.glasswareKey,
            references: inputs.images ?? [],
            // Inherit the flow's active style so the engineered prompt is style-aware.
            styleInstruction: context?.activeStyleContent,
        },
        context,
    );

    return { prompt: data.prompt, references: data.references };
}

export const skillNodeDefinition: NodeDefinition<SkillData, NodeInputs> = {
    type: "skill",
    inputs: {
        "intent-input": "text",
        "reference-input": "image",
    },
    outputs: {
        "prompt-output": "text",
        "references-output": "image",
    },
    defaultData: {
        type: "skill",
        name: "Skill",
        skill: FLOW_SKILLS[0].key,
    },
    gatherInputs: (node, edges, getSourceData) => {
        const inputs: NodeInputs = { images: [] };

        const intentEdge = edges.find(
            (e) => e.target === node.id && e.targetHandle === "intent-input",
        );
        if (intentEdge) {
            const sourceData = getSourceData(
                intentEdge.source,
                intentEdge.sourceHandle,
            );
            const value = getSourceValue(sourceData);
            if (typeof value === "string") inputs.intent = value;
        }

        const refEdges = edges.filter(
            (e) => e.target === node.id && e.targetHandle === "reference-input",
        );
        for (const edge of refEdges) {
            const sourceData = getSourceData(edge.source, edge.sourceHandle);
            const value = getSourceValue(sourceData);
            if (!value) continue;
            const raw = Array.isArray(value) ? value : [value];
            inputs.images?.push(...buildFileValues(raw, sourceData));
        }

        return inputs;
    },
    execute: (node, inputs, context) =>
        executeSkillNode(node, inputs as SkillInputs, context),
};
