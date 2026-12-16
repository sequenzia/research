import type { ComponentType } from "react";
import type { MDXProps } from "mdx/types";
import Codex from "@/content/published/codex-ecosystem.mdx";
import Custom from "@/content/published/custom-agents.mdx";
import Chat from "@/content/published/chatkit.mdx";
import Interfaces from "@/content/published/agent-interfaces.mdx";
import Factories from "@/content/published/ai-agent-software-factories.mdx";
import { studies } from "./catalog";

export const bodies: Record<string, ComponentType<MDXProps>> = {
  "sr-001": Codex, "sr-002": Custom, "sr-003": Chat, "sr-004": Interfaces,
  "sr-005": Factories,
};

const ids = new Set(studies.map(s => s.id));
if (studies.some(s => !Object.hasOwn(bodies, s.id) || !/^[a-z0-9-]+$/.test(s.slug))
  || ids.size !== studies.length || new Set(studies.map(s => s.slug)).size !== studies.length) {
  throw new Error("Check study IDs, slugs and published MDX imports.");
}
