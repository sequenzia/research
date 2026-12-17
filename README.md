# Sequenzia Research

Sequenzia Research is where Stephen Sequenzia publishes research on AI agents: how they do real work and which checks make the result trustworthy. It is written for engineers and technical leads deciding how to adopt these tools. Anyone can read the library and save bookmarks in their browser. Private discussions are optional.

## What gets published

- **Study.** A short review of public sources that answers one question.
- **Deep Dive.** A long review that follows a decision through public examples.
- **Field note.** A first-hand, informal account of something built or tried.
- **Experiment.** A test whose question and pass mark are written before the run, with public code, configuration and logs.

The library holds Studies and Deep Dives today. Experiments begin with the fine-tuning Experiment in [the site plan](internal/research/RESEARCH_SITE_PLAN.md), which also records the agreed direction and sequence. Field notes begin with the first note.

## How a piece gets published

1. The owner picks a question and directs AI agents with the [research brief](SETUP.md#research-brief-for-an-ai-agent). For a Study or Deep Dive, the agents read publicly accessible material and write a private draft with citations.
2. Agents that did not write the draft [check each claim](SETUP.md#validate-a-draft) against its source. Every claim shows its basis: reported by a source, interpreted by the owner, recomputed from published data, observed first-hand or measured in an Experiment.
3. The owner decides what to publish. Only approved pieces enter the public catalog and the site build. Keep drafts and secrets out of Git.

Prototype and experiment code lives in its own public repositories. This repository only publishes the write-ups.

## Local preview

Use Node.js 22.13 or newer and npm. From the project root, run the following commands.

```sh
npm ci
npm run dev
```

Open [the library](http://127.0.0.1:3000). No environment variables are required for reading. For a production preview, stop the development server and run `npm run build` followed by `npm start`.

## Reading and discussion

Start with the featured study, browse summaries by topic, or press `/` to search. Each study opens with a question and key finding. An outline, captioned illustration and linked references lead into a separate discussion.

Discussions are switched off for now. Once enabled, only the owner and invited members can read and post. Each person can edit only their own comments. Without a Supabase connection, discussions stay closed.

## Implementation

- Next.js and TypeScript pre-render the library, published MDX articles and original SVG diagrams. The app is compatible with Vercel.
- Supabase Auth handles passwordless email sign-in. Postgres enforces membership, author permissions and same-article replies.

See the [owner guide](SETUP.md) for publishing, invitations, mail delivery, database setup and verification.
