import type { Drawing } from "./plates";

type Source = [label: string, url: string];

export type Study = {
  id: string;
  slug: string;
  art: Exclude<Drawing, "map" | "compact">;
  title: string;
  summary: string;
  tags: string[];
  researcher: "ai-agent" | null; // The first four studies have no recorded credit.
  reviewed: string;
  minutes: number;
  question: string;
  finding: string;
  outline: string[];
  caption: string;
  sources: [Source, ...Source[]];
};

const runtimes: Source = ["OpenAI — Comparing agent runtimes", "https://developers.openai.com/api/docs/guides/agents"];
const sdk: Source = ["OpenAI — Codex SDK", "https://learn.chatgpt.com/docs/codex-sdk"];
const recovery: Source = ["OpenAI — Agents API beta errors and recovery", "https://developers.openai.com/api/docs/guides/agents-api/errors"];
const managed: Source = ["OpenAI — Agents API beta", "https://developers.openai.com/api/docs/guides/agents-api/overview"];

// Explicit publication list. IDs belong to discussions and bookmarks and never change with a slug.
export const studies: Study[] = [
  {
    id: "sr-002", slug: "custom-agents", art: "workflow",
    title: "Designing custom agents with Codex",
    summary: "How to split a multi-step workflow between application code and an agent that can act on its own.",
    tags: ["AI agents", "Architecture", "Codex"],
    researcher: null,
    reviewed: "December 15, 2026", minutes: 2,
    question: "Which decisions should a custom agent make, and which should stay in the application?",
    finding: "Let the agent work within a step. Keep the rules for advancing, retrying and approving work in application code, even when a service runs the agent.",
    outline: ["A bounded assignment", "Who runs the loop?", "Test the handoff"],
    caption: "An application distributes work to separate steps. Each step returns a result that the application can check before deciding what happens next.",
    sources: [
      runtimes, ["OpenAI — Agents SDK", "https://developers.openai.com/api/docs/guides/agents/sdk"], sdk,
      recovery, ["OpenAI — Events and items", "https://developers.openai.com/api/docs/guides/agents-api/sessions/events"],
    ],
  },
  {
    id: "sr-003", slug: "chatkit", art: "chat",
    title: "Where ChatKit ends and your app begins",
    summary: "A closer look at what happens between sending a message and seeing an agent’s reply.",
    tags: ["Interfaces", "AI agents"],
    researcher: null,
    reviewed: "December 15, 2026", minutes: 2,
    question: "What does an application still need to own when it embeds a complete chat interface?",
    finding: "ChatKit renders the conversation. Your server checks access, stores the thread and connects it to the agent.",
    outline: ["Follow one message", "Designing an action", "A two-reader test"],
    caption: "Two sides of a conversation. The visible chat sits in front of an endpoint that manages identity, agent calls and conversation history.",
    sources: [
      ["OpenAI — ChatKit", "https://developers.openai.com/api/docs/guides/chatkit"],
      ["OpenAI — Run ChatKit on your own server", "https://developers.openai.com/api/docs/guides/custom-chatkit"],
    ],
  },
  {
    id: "sr-004", slug: "agent-interfaces", art: "bridge",
    title: "One interface, many agents",
    summary: "What changes when a desktop app needs to speak to both a coding agent and a general-purpose assistant?",
    tags: ["Protocols", "Interfaces"],
    researcher: null,
    reviewed: "December 15, 2026", minutes: 2,
    question: "Can the same desktop interface support different kinds of agents without losing important behavior?",
    finding: "Start with the events that must survive a change of agent. A shared chat view is useful only if the integration also preserves requests for permission, cancellation and the outcome of each action.",
    outline: ["The missing event", "Two protocols", "What to prototype"],
    caption: "An adapter sits between two contracts. Check which events can pass in each direction before committing to a shared interface.",
    sources: [
      ["AG-UI — Protocol overview", "https://docs.ag-ui.com/introduction"],
      ["Agent Client Protocol — TypeScript library", "https://agentclientprotocol.com/libraries/typescript"],
      ["Agent Client Protocol — Tool calls and permissions", "https://agentclientprotocol.com/protocol/v1/tool-calls"],
      ["Agent Client Protocol — Prompt turn and cancellation", "https://agentclientprotocol.com/protocol/v1/prompt-turn"],
    ],
  },
  {
    id: "sr-001", slug: "codex-ecosystem", art: "codex",
    title: "Mapping the Codex ecosystem",
    summary: "A guide to the interfaces, runtimes, and tools behind Codex, and how they fit together.",
    tags: ["Codex", "Architecture", "AI agents"],
    researcher: null,
    reviewed: "December 15, 2026", minutes: 3,
    question: "When you build with Codex, which parts run inside your application and which can you hand off?",
    finding: "Decide who runs the agent loop first. OpenAI can manage the Codex harness through the Agents API beta, your app can run an agent through the Agents SDK, or you can build directly on model responses.",
    outline: ["Inside the harness", "Three runtime choices", "Connecting to Codex", "Connecting a tool"],
    caption: "A conceptual view of Codex. An interface submits the task, the harness coordinates tools and turns, and model access supplies the next response. Hosting can change without changing the interface.",
    sources: [
      managed, runtimes, sdk,
      ["OpenAI — Model Context Protocol", "https://learn.chatgpt.com/docs/extend/mcp"], recovery,
    ],
  },
];

export const featured = studies.find(study => study.id === "sr-001")!;

export const STUDIES_PER_PAGE = 8;

export type LibraryView = { query: string; tag: string; page: number };

export function libraryResults(
  catalog: readonly Study[],
  { query = "", tag = "", page = 1 }: Partial<LibraryView> = {},
  saved?: readonly string[],
) {
  const all = saved ? catalog.filter(s => saved.includes(s.id)) : catalog;
  const words = query.toLowerCase().match(/\S+/g) ?? [];
  const matches = all.filter(s => {
    if (tag && !s.tags.includes(tag)) return false;
    if (!words.length) return true;
    const text = [
      s.title, s.summary, s.question, s.finding, ...s.tags, ...s.outline,
      ...s.sources.map(([name]) => name),
    ].join(" ").toLowerCase();
    return words.every(word => text.includes(word));
  });

  const total = matches.length;
  const pages = Math.ceil(total / STUDIES_PER_PAGE);
  const current = Number.isSafeInteger(page) ? Math.max(1, Math.min(page, pages)) : 1;
  const offset = (current - 1) * STUDIES_PER_PAGE;
  return { all, total, pages, current, results: matches.slice(offset, offset + STUDIES_PER_PAGE) };
}

// Keep both ends and a short window around the current page.
export function pageNumbers(current: number, pages: number): (number | null)[] {
  if (pages <= 1) return [];
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, null, pages];
  if (current >= pages - 3) return [1, null, pages - 4, pages - 3, pages - 2, pages - 1, pages];
  return [1, null, current - 1, current, current + 1, null, pages];
}
