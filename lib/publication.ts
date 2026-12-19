import type { ComponentType } from "react";
import type { MDXProps } from "mdx/types";
import Codex from "@/content/published/codex-ecosystem.mdx";
import Factories from "@/content/published/ai-agent-software-factories.mdx";
import FineTuning from "@/content/published/fine-tuning-open-weight-models.mdx";
import AutonomousResearch from "@/content/published/what-is-autonomous-research.mdx";
import SpecializedDomains from "@/content/published/fine-tuning-specialized-domains.mdx";
import AutonomousRD from "@/content/published/autonomous-rd-for-custom-models-and-agents.mdx";
import { retiredIds, studies } from "./catalog";

export const bodies: Record<string, ComponentType<MDXProps>> = {
  "sr-001": Codex, "sr-005": Factories, "sr-006": FineTuning,
  "sr-007": AutonomousResearch, "sr-008": SpecializedDomains,
  "sr-009": AutonomousRD,
};

const ids = new Set(studies.map(s => s.id));
if (studies.some(s => !Object.hasOwn(bodies, s.id) || retiredIds.includes(s.id) || !/^[a-z0-9-]+$/.test(s.slug))
  || ids.size !== studies.length || new Set(studies.map(s => s.slug)).size !== studies.length) {
  throw new Error("Check study IDs, slugs and published MDX imports.");
}
