# Sequenzia Research

Sequenzia Research supports short studies and longer Deep Dives prepared by AI agents from public sources. The library covers AI agents, developer tools and interface design. Anyone can read the studies and save bookmarks in their browser. Private discussions are optional.

## How a study gets published

1. Give an AI agent a question using the [research brief](SETUP.md#research-brief-for-an-ai-agent). The agent reads publicly accessible material and writes a private draft with citations.
2. Check which claims the sources support and where the agent draws its own conclusions. Original experiments and data collection are out of scope for now.
3. The owner decides what to publish. Only approved studies enter the public catalog and the site build. Keep drafts and secrets out of Git.

## Local preview

Use Node.js 22.13 or newer and npm. From the project root, run the following commands.

```sh
npm ci
npm run dev
```

Open [the library](http://127.0.0.1:3000). No environment variables are required for reading. For a production preview, stop the development server and run `npm run build` followed by `npm start`.

## Reading and discussion

Start with the featured study, browse summaries by topic, or press `/` to search. Each study opens with a question and key finding. An outline, captioned illustration and linked references lead into a separate discussion.

Only the owner and invited members can read and post in discussions. Each person can edit only their own comments. Without a Supabase connection, discussions stay closed.

## Implementation

- Next.js and TypeScript pre-render the library, published MDX articles and original SVG diagrams. The app is compatible with Vercel.
- Supabase Auth handles passwordless email sign-in. Postgres enforces membership, author permissions and same-article replies.

See the [owner guide](SETUP.md) for publishing, invitations, mail delivery, database setup and verification.

## First live check

Read one study on a phone and a laptop with an invited colleague. Verify that anyone can read the article, only members can see the discussion and neither person can edit the other's comments.
