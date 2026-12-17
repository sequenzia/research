import type { Drawing } from "./plates";

type Source = [label: string, url: string];

export const formats = { study: "Study", "deep-dive": "Deep Dive" } as const;
type Format = keyof typeof formats;

export const programs = {
  "software-factories": "Software factories",
  "agent-platforms": "Agent platforms",
} as const;

// Studies and Deep Dives review public sources, so no entry can claim a first-hand basis.
export const bases = { reported: "Reported", interpreted: "Interpreted", recomputed: "Recomputed" } as const;
type Basis = keyof typeof bases;

// What the agents did, what the owner did and what was checked, in the owner's voice.
type Credits = { agents: string; owner: string; checked: string };

export type Study = {
  id: string;
  slug: string;
  format: Format;
  program: keyof typeof programs;
  art: Exclude<Drawing, "map" | "compact" | "codex-routes" | "factory-flow">;
  title: string;
  summary: string;
  tags: string[];
  credits: Credits;
  basis: [Basis, ...Basis[]];
  reviewed: string;
  minutes: number;
  question: string;
  finding: string;
  outline: string[];
  caption: string;
  sources: [Source, ...Source[]];
};

// Retired IDs stay reserved. A browser may still hold a bookmark under one, and a thread may still use it.
export const retiredIds = ["sr-002", "sr-003", "sr-004"];

// Explicit publication list. IDs belong to discussions and bookmarks and never change with a slug.
export const studies: Study[] = [
  {
    id: "sr-005", slug: "ai-agent-software-factories", format: "deep-dive", program: "software-factories", art: "factory",
    title: "AI Agent Software Factories",
    summary: "Follow a feature across three branches. See where agents need independent checks, compare tools and work out the cost of a delivered change.",
    tags: ["AI agents", "Architecture"],
    credits: {
      agents: "AI agents gathered the public sources and wrote the draft.",
      owner: "I chose the question, directed the research and approved the published text.",
      checked: "Three agents independently checked the material claims on outcome studies, open-source projects and paid services against primary sources. A separate pass traced the Vercel request through its issue and three pull requests. The check covered material claims, not every sentence.",
    },
    basis: ["reported", "interpreted"],
    reviewed: "December 15, 2026", minutes: 25,
    question: "How far should a team let coding agents take a change from ticket to release?",
    finding: "Start with recurring work the team can check independently. Let the agent choose how to implement it. Keep approval, release and rollback under explicit control. Expand when more requests reach users without overloading reviewers or increasing failures.",
    outline: [
      "One request, three merges",
      "How a factory works",
      "From ticket to release",
      "Independent checks",
      "Where the time goes",
      "Open-source options",
      "Managed services",
      "Cost per request",
      "Buy, build or wait?",
    ],
    caption: "A worker proposes a revision. A failed check sends it back for a limited repair or stops the run for human review. Approval applies only to the revision that passed. After release the owner can roll it back.",
    sources: [
      ["Vercel AI SDK — Issue #17898, blocked domains", "https://github.com/vercel/ai/issues/17898"],
      ["Vercel AI SDK — Pull request #18033, main", "https://github.com/vercel/ai/pull/18033"],
      ["Vercel AI SDK — Pull request #18035, v6", "https://github.com/vercel/ai/pull/18035"],
      ["Vercel AI SDK — Pull request #18036, v5", "https://github.com/vercel/ai/pull/18036"],
      ["Vercel — Building a software factory for AI SDK", "https://vercel.com/blog/building-a-software-factory-for-ai-sdk"],
      ["StrongDM — Software Factory, scenarios and the Digital Twin Universe", "https://factory.strongdm.ai/"],
      ["Dan Shapiro — The Five Levels, January 23, 2026", "https://www.danshapiro.com/blog/2026/01/the-five-levels-from-spicy-autocomplete-to-the-software-factory/"],
      ["OpenAI — Symphony service specification, §§1–2", "https://github.com/openai/symphony/blob/main/SPEC.md"],
      ["OpenAI — Symphony Elixir, How it works", "https://github.com/openai/symphony/blob/main/elixir/README.md"],
      ["GitHub Docs — About protected branches", "https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches"],
      ["Stripe, Alistair Gray — Minions, Part 1", "https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents"],
      ["Stripe, Alistair Gray — Minions, Part 2, Blueprints and CI", "https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2"],
      ["OpenAI — An open-source spec for Codex orchestration, Symphony", "https://openai.com/index/open-source-codex-orchestration-symphony/"],
      ["OpenAI, Ryan Lopopolo — Harness engineering", "https://openai.com/index/harness-engineering/"],
      ["Git — git-worktree, description and details", "https://git-scm.com/docs/git-worktree"],
      ["DORA — Software delivery performance metrics", "https://dora.dev/guides/dora-metrics/"],
      ["GitHub Docs — Risks and mitigations for Copilot cloud agent", "https://docs.github.com/en/copilot/concepts/security-governance-and-network-settings/risks-and-mitigations"],
      ["GitHub Docs — Secure use of GitHub Actions, environment secrets", "https://docs.github.com/en/actions/reference/security/secure-use"],
      ["GitHub Docs — OpenID Connect for Actions", "https://docs.github.com/en/actions/concepts/security/openid-connect"],
      ["GitHub Docs — Artifact attestations", "https://docs.github.com/en/actions/concepts/security/artifact-attestations"],
      ["AGENTS.md — Project conventions", "https://agents.md/"],
      ["Agentic AI Foundation — Agent Skills", "https://aaif.io/projects/agent-skills"],
      ["Model Context Protocol — Introduction", "https://modelcontextprotocol.io/docs/getting-started/intro"],
      ["Agent Client Protocol — Introduction", "https://agentclientprotocol.com/overview/introduction"],
      ["Agent2Agent — What is A2A?", "https://a2a-protocol.org/latest/topics/what-is-a2a/"],
      ["OpenTelemetry — Semantic conventions for GenAI agent spans", "https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/gen-ai-agent-spans.md"],
      ["Spotify Engineering — Background Coding Agents, Honk Part 3, feedback loops", "https://engineering.atspotify.com/2025/12/feedback-loops-background-coding-agents-part-3"],
      ["Yang et al. — (When) Should a Software Factory be Lights-off?, v1, §§3–4 and Table 1", "https://arxiv.org/html/2610.13668v1"],
      ["METR — Many SWE-bench-Passing PRs Would Not Be Merged into Main", "https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/"],
      ["Spotify Engineering — Background Coding Agents, Honk Part 4, dataset migrations", "https://engineering.atspotify.com/2026/4/background-coding-agents-dataset-migrations-honk-part-4"],
      ["Becker et al., METR — Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity (PDF)", "https://metr.org/Early_2025_AI_Experienced_OS_Devs_Study-paper.pdf"],
      ["METR — We are Changing our Developer Productivity Experiment Design", "https://metr.org/blog/2026-02-24-uplift-update/"],
      ["He et al. — AI Writes Faster Than Humans Can Review, v4, §§III–IV and appendices A, C–D", "https://arxiv.org/html/2607.01904v4"],
      ["Chen and Stratton — Artificial Intelligence in the Firm, November 19 working paper, §§4–5 (PDF)", "https://fion.ac/jellyfish.pdf"],
      ["Faros AI — The AI Productivity Paradox", "https://www.faros.ai/blog/ai-software-engineering"],
      ["Faros AI — The Acceleration Whiplash, ten takeaways", "https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways"],
      ["Faros AI — The Speed Trap, eight takeaways", "https://www.faros.ai/blog/ai-speed-trap-takeaways"],
      ["Qodo — The 2026 State of AI Code Quality Report, survey summary", "https://www.qodo.ai/blog/state-of-ai-code-quality-report-2026/"],
      ["Symphony — License", "https://raw.githubusercontent.com/openai/symphony/main/LICENSE"],
      ["Attractor — License", "https://raw.githubusercontent.com/strongdm/attractor/main/LICENSE"],
      ["StrongDM — Attractor repository", "https://github.com/strongdm/attractor"],
      ["StrongDM — Attractor pipeline specification, §1.3", "https://github.com/strongdm/attractor/blob/main/attractor-spec.md"],
      ["Zeroshot — License", "https://raw.githubusercontent.com/the-open-engine/zeroshot/main/LICENSE"],
      ["The Open Engine — Zeroshot, software-change graph", "https://github.com/the-open-engine/zeroshot"],
      ["Paperclip — License", "https://raw.githubusercontent.com/PaperclipAI/paperclip/master/LICENSE"],
      ["Paperclip — Repository, architecture and FAQ", "https://github.com/PaperclipAI/paperclip"],
      ["Kubernetes SIGs — Agent Sandbox, scope and components", "https://github.com/kubernetes-sigs/agent-sandbox"],
      ["Agent Sandbox — License", "https://raw.githubusercontent.com/kubernetes-sigs/agent-sandbox/main/LICENSE"],
      ["Mastra — Self-hosted Factory template, prerequisites and sandbox", "https://github.com/mastra-ai/template-factory-self-hosted"],
      ["Kiro Crew — License", "https://raw.githubusercontent.com/kirodotdev/KiroCrew/main/LICENSE"],
      ["Kiro — Crew agent backends", "https://kiro.dev/docs/crew/features/agent-backends/"],
      ["Kiro — Shared Kiro Crew, access and attribution", "https://kiro.dev/docs/crew/shared-crews/"],
      ["OpenHands — Core license", "https://raw.githubusercontent.com/OpenHands/OpenHands/main/LICENSE"],
      ["OpenHands — Enterprise backend license, Free Trial", "https://raw.githubusercontent.com/OpenHands/enterprise/main/LICENSE"],
      ["OpenHands — Pricing and plan comparison", "https://openhands.dev/pricing"],
      ["Steve Yegge — Gas Town", "https://yegge.ai/gastown"],
      ["Daytona — Archived repository and maintenance notice", "https://github.com/daytonaio/daytona"],
      ["Daytona — v0.190.0 license", "https://raw.githubusercontent.com/daytonaio/daytona/v0.190.0/LICENSE"],
      ["Factory — Workstreams", "https://docs.factory.com/workstreams/overview"],
      ["Factory — Pricing", "https://factory.com/pricing"],
      ["Warp — Self-hosting overview", "https://docs.warp.dev/factories/self-hosting/"],
      ["Warp — Factories pricing, agent hours", "https://www.warp.dev/pricing"],
      ["Cognition — Devin plans and pricing", "https://devin.ai/pricing"],
      ["Cognition — Cognition for Government", "https://cognition.com/blog/cognition-for-government"],
      ["Harness — Augment Code asset acquisition and Cosmos announcement", "https://www.harness.io/press-and-news/harness-acquires-augment-code"],
      ["Blitzy — Sandbox announcement, pricing FAQ", "https://blitzy.com/blog/the-blitzy-sandbox-is-open-autonomous-software-development-at-no-cost"],
      ["GitHub Docs — Enabling Agent Merge automatically with pull request policies", "https://docs.github.com/en/copilot/how-tos/copilot-on-github/set-up-copilot/configure-agent-merge"],
      ["GitHub Docs — Copilot automations, availability and billing", "https://docs.github.com/en/copilot/concepts/agent-capabilities/agent-powered-workflows-and-operations/about-automations"],
      ["OpenAI — Codex Cloud", "https://learn.chatgpt.com/docs/cloud"],
      ["OpenAI — Agents API overview and pricing", "https://developers.openai.com/api/docs/guides/agents-api/overview"],
      ["Anthropic — Pricing, Claude Managed Agents", "https://platform.claude.com/docs/en/about-claude/pricing"],
      ["Google — Jules limits and plans", "https://jules.google/docs/usage-limits"],
      ["Cursor — Run cloud agents on machines you manage", "https://cursor.com/blog/self-hosted-machines"],
      ["Grok — Cursor is now Grok Build", "https://grok.com/news/cursor-is-now-grok-build"],
      ["Anthropic — Choosing an agent environment", "https://platform.claude.com/docs/en/managed-agents/choosing-an-environment"],
      ["Factory — Airgapped Deployment, network contract", "https://docs.factory.com/enterprise/airgapped-deployment"],
      ["Warp — WarpBench, measuring coding agents", "https://www.warp.dev/factories/benchmarks/warpbench"],
      ["Uber Engineering — Running a Software Factory Efficiently at Uber Scale", "https://www.uber.com/us/en/blog/efficient-software-factory/"],
    ],
  },
  {
    id: "sr-001", slug: "codex-ecosystem", format: "deep-dive", program: "agent-platforms", art: "codex",
    title: "Mapping the Codex ecosystem",
    summary: "I use one public example and OpenAI’s documentation to work out where the agent loop runs on each route, which routes run Codex and which responsibilities stay with your application.",
    tags: ["Codex", "Architecture", "AI agents"],
    credits: {
      agents: "AI agents read OpenAI’s documentation and example code and wrote the draft.",
      owner: "I chose the question and the scope, directed the research and approved the published text.",
      checked: "Three agents that did not write the draft checked its claims against the cited pages and found four errors that changed the conclusion. After the corrections, two more agents rechecked the revised text, and a sixth checked the question, summary, key finding and caption, which led me to narrow two of them. The check covered material claims, not every sentence.",
    },
    basis: ["reported", "interpreted"],
    reviewed: "December 16, 2026", minutes: 18,
    question: "When you build on Codex, who runs the agent loop, and what does your application still have to own?",
    finding: "Decide where the loop runs first. Of the three runtimes OpenAI compares, its guide names Codex for the Agents API alone. On each of them, I count four jobs that stay with your application: checking what already happened before a retry, choosing how actions are reviewed, limiting what the agent can reach and knowing who the user is. For the built-in shell and file-editing tools I found no documented way for a person to approve an action inside an Agents API turn, so put that decision in a function tool that is the agent’s only way to act, or in a step your own code runs.",
    outline: [
      "One issue, three owners",
      "Many surfaces",
      "Who runs the loop?",
      "Driving Codex from code",
      "State and recovery",
      "Approvals and limits",
      "Tools and reach",
      "The chat surface",
      "Choosing a starting point",
    ],
    caption: "Where the agent loop runs on each route. With the Agents API it runs in OpenAI’s service, and commands run in an environment you choose. With the Agents SDK it runs in your application. With the Responses API it runs in your application, with optional hosted orchestration. When a script drives Codex, I read the loop as running in the environment where that Codex process runs, such as your machine or a CI job.",
    sources: [
      ["OpenAI Cookbook — Turn a new GitHub issue into an investigation, Agents API example with code", "https://github.com/openai/openai-cookbook/tree/6dc6324fb9ed780b32b787f23fad336e9f1eff15/examples/agents_api/apps/github_issues"],
      ["OpenAI — Agents, compare runtime options", "https://developers.openai.com/api/docs/guides/agents"],
      ["OpenAI — Agents API overview", "https://developers.openai.com/api/docs/guides/agents-api/overview"],
      ["OpenAI — Agents API architecture", "https://developers.openai.com/api/docs/guides/agents-api/architecture"],
      ["OpenAI — Agents API, self-hosted sandboxes", "https://developers.openai.com/api/docs/guides/agents-api/environments/self-hosted"],
      ["OpenAI — Agents API, OpenAI-hosted sandboxes", "https://developers.openai.com/api/docs/guides/agents-api/environments/openai-hosted"],
      ["OpenAI — Agents SDK", "https://developers.openai.com/api/docs/guides/agents/sdk"],
      ["OpenAI — Agents SDK, running agents", "https://developers.openai.com/api/docs/guides/agents/running-agents"],
      ["OpenAI — Migrate to the Responses API", "https://developers.openai.com/api/docs/guides/migrate-to-responses"],
      ["OpenAI, ChatGPT Learn — Codex SDK", "https://learn.chatgpt.com/docs/codex-sdk"],
      ["OpenAI, ChatGPT Learn — Codex App Server", "https://learn.chatgpt.com/docs/app-server"],
      ["OpenAI, ChatGPT Learn — Codex non-interactive mode", "https://learn.chatgpt.com/docs/non-interactive-mode"],
      ["OpenAI, ChatGPT Learn — Codex GitHub Action", "https://learn.chatgpt.com/docs/github-action"],
      ["OpenAI, ChatGPT Learn — Codex open source", "https://learn.chatgpt.com/docs/open-source"],
      ["OpenAI — Agents API, events and items", "https://developers.openai.com/api/docs/guides/agents-api/sessions/events"],
      ["OpenAI — Agents API, errors and recovery", "https://developers.openai.com/api/docs/guides/agents-api/errors"],
      ["OpenAI — Agents API, manage sessions", "https://developers.openai.com/api/docs/guides/agents-api/sessions/manage"],
      ["OpenAI — Agents API, functions", "https://developers.openai.com/api/docs/guides/agents-api/tools/functions"],
      ["OpenAI — Agents API, automatic review", "https://developers.openai.com/api/docs/guides/agents-api/sessions/approvals"],
      ["OpenAI — Agents SDK, guardrails and human review", "https://developers.openai.com/api/docs/guides/agents/guardrails-approvals"],
      ["OpenAI — Agents SDK, results and state", "https://developers.openai.com/api/docs/guides/agents/results"],
      ["OpenAI, ChatGPT Learn — Codex agent approvals and security", "https://learn.chatgpt.com/docs/agent-approvals-security"],
      ["OpenAI, ChatGPT Learn — Codex sandbox", "https://learn.chatgpt.com/docs/sandboxing"],
      ["OpenAI, ChatGPT Learn — Model Context Protocol in ChatGPT and Codex", "https://learn.chatgpt.com/docs/extend/mcp"],
      ["OpenAI — Agents API, MCP connections", "https://developers.openai.com/api/docs/guides/agents-api/tools/mcp"],
      ["OpenAI — ChatKit", "https://developers.openai.com/api/docs/guides/chatkit"],
      ["OpenAI — Run ChatKit on your own server", "https://developers.openai.com/api/docs/guides/custom-chatkit"],
      ["OpenAI — Actions in ChatKit", "https://developers.openai.com/api/docs/guides/chatkit-actions"],
      ["OpenAI — Migrate from Agent Builder", "https://developers.openai.com/api/docs/guides/agent-builder/migrate-from-agent-builder"],
      ["OpenAI, ChatGPT Learn — Codex Cloud", "https://learn.chatgpt.com/docs/cloud"],
      ["OpenAI — Agents SDK, orchestration and handoffs", "https://developers.openai.com/api/docs/guides/agents/orchestration"],
      ["OpenAI — Agents API, run and continue sessions", "https://developers.openai.com/api/docs/guides/agents-api/sessions"],
      ["OpenAI — API reference, create agent session input events", "https://developers.openai.com/api/reference/resources/beta/subresources/agents/subresources/sessions/subresources/events/methods/create"],
      ["OpenAI Cookbook — Build an SRE agent for incident response, Agents API example", "https://developers.openai.com/cookbook/examples/agents_api/apps/sev_bot/readme"],
      ["OpenAI — Agents API, computer use", "https://developers.openai.com/api/docs/guides/agents-api/tools/computer-use"],
    ],
  },
];

export const featured = studies.find(study => study.id === "sr-005")!;

export const STUDIES_PER_PAGE = 8;

export type LibraryView = { query: string; tag: string; format: Format | ""; page: number };

export function libraryResults(
  catalog: readonly Study[],
  { query = "", tag = "", format = "", page = 1 }: Partial<LibraryView> = {},
  saved?: readonly string[],
) {
  const all = saved ? catalog.filter(s => saved.includes(s.id)) : catalog;
  const words = query.toLowerCase().match(/\S+/g) ?? [];
  const matches = all.filter(s => {
    if (format && s.format !== format) return false;
    if (tag && !s.tags.includes(tag)) return false;
    if (!words.length) return true;
    const text = [
      formats[s.format], programs[s.program], s.title, s.summary, s.question, s.finding, ...s.tags, ...s.outline,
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
