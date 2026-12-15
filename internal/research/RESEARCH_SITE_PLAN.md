# Research site plan

Use coding agents to help the owner bring their research together in a polished web app. Anyone should be able to read a study and understand its main finding. Start the discussion with about five invited colleagues.

## Agreed access rules

- **Reading** — Anyone can read published articles without signing in.
- **Editing and publishing** — Only the owner can edit research in private and decide what goes live.
- **Commenting** — Each article has one simple thread. Only the owner and invited participants can post. Everyone, including the owner, can edit only their own comments.

**Open decision — Who can read the discussion?** Start with threads visible only to the owner and invited participants, so colleagues can give feedback privately. Confirm this default with the owner. The posting rule applies either way.

## Recommended reading experience

- **Library** — Feature one study. Give each article a short summary and tags, and let readers search the collection.
- **Article** — Lead with the research question and key finding. Use a comfortable reading column and a section outline. Let wide figures extend beyond the text, with captions beneath them. Link citations to the references.
- **Discussion** — Give the thread its own section below the article so readers can follow the research without interruption.

## Recommended implementation

1. **Author and preview.** The owner and coding agents prepare [MDX files](https://nextjs.org/docs/app/guides/mdx) in a private Git repository. MDX allows optional interactive figures inside Markdown. Preview changes locally for the owner's review.
2. **Publish.** Use [one Next.js app on Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs) to pre-render approved articles. Exclude drafts from public builds, including search results and direct URLs.
3. **Invite colleagues.** Use Supabase Auth for email invitations and [passwordless sign-in](https://supabase.com/docs/guides/auth/auth-email-passwordless). Configure [outbound email via custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) before inviting people outside the Supabase project team.
4. **Protect the discussion.** Store membership and comments in Supabase Postgres. Enforce membership and comment ownership with [row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security). With private threads, load comments separately after sign-in. Key each thread to a stable article ID so title or URL changes preserve the conversation.

## First milestone

- [ ] Prepare one real article with a captioned figure, linked citations and a working discussion.
- [ ] Test with one invited colleague on a phone and a laptop. Check that signed-out readers can read the article and that uninvited readers cannot post. Verify thread visibility against the owner's decision.
- [ ] Have the owner and colleague each post a comment. Verify that each can edit their own comment and neither can edit the other's.
