# Research site plan

For now, publish research that AI agents conduct by reading and comparing publicly available sources. Readers should be able to follow a claim back to its evidence and see where the agent offers an interpretation. Original experiments and data collection are outside the current scope.

## Agreed access rules

- **Reading** — Anyone can read published articles without signing in.
- **Editing and publishing** — Agents prepare private drafts. The owner reviews them and decides what goes live.
- **Commenting** — Start with about five invited colleagues. Only the owner and invited participants can read and post in each article’s thread. Everyone, including the owner, can edit only their own comments. Private discussion is never a source for a study.

## Recommended reading experience

- **Library** — Feature one study. Give each article a short summary and tags, and let readers search the collection.
- **Article** — Explain how the study was prepared and when its sources were checked. Lead with the research question and key finding. Use a comfortable reading column and a section outline. Let wide figures extend beyond the text, with captions beneath them. Link citations to the public references.
- **Discussion** — Give the thread its own section below the article so readers can follow the research without interruption.

## Recommended implementation

1. **Research and review.** Use the [agent brief](../../SETUP.md#research-brief-for-an-ai-agent). Keep drafts outside this public repository or in the ignored root `drafts/` folder. Check the citations and convert only owner-approved material to [MDX](https://nextjs.org/docs/app/guides/mdx).
2. **Publish.** Use [one Next.js app on Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs) to pre-render approved articles. Exclude drafts from public builds, including search results and direct URLs.
3. **Invite colleagues.** Use Supabase Auth for email invitations and [passwordless sign-in](https://supabase.com/docs/guides/auth/auth-email-passwordless). Configure [outbound email via custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) before inviting people outside the Supabase project team.
4. **Protect the discussion.** Store membership and comments in Supabase Postgres. Enforce membership and comment ownership with [row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security). With private threads, load comments separately after sign-in. Key each thread to a stable article ID so title or URL changes preserve the conversation.

## First milestone

- [ ] Review an agent’s draft against its public sources and preview the approved study with a captioned figure and linked citations.
- [ ] Test with one invited colleague on a phone and a laptop. Check that signed-out readers can read the article and open its sources, and that uninvited readers cannot read or post comments.
- [ ] Have the owner and colleague each post a comment. Verify that each can edit their own comment and neither can edit the other's.
