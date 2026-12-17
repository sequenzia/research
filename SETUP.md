# Owner guide

## Research brief for an AI agent

Give the agent a focused question. You can reuse this prompt.

> What does the public evidence tell us about **[question]**?
>
> Write a short study in Markdown for the owner to review. Write in the first person as the owner. Use only material anyone can open without paying or signing in. Read the primary sources yourself. Prefer papers, specifications, official documentation and public repositories. Skip private material, original experiments and new data collection. Never say the owner ran or tested anything.
>
> Open with the question and a concise answer, labelled as the key finding. Link each factual claim to the source that supports it. Attribute any reported measurements to the original authors. Explain what you infer, where sources disagree and what they leave unanswered. Show the steps of any calculation on published figures. Label any suggested test as a proposal.
>
> Include a title, a one-sentence summary, section headings, a diagram idea with a caption, and a list of source titles and URLs with the date you checked them. Save the draft in the ignored `drafts/` directory or outside the checkout. Stop before publication.

## Preparing a Deep Dive

For a longer report, ask for a **Deep Dive** in the same brief. Start with a decision the reader faces. Follow a public example through the decision, compare approaches and explain disagreements or gaps in the evidence. Give reported results their units, time frames and limits. Separate the authors’ findings from your recommendations and clearly label hypothetical calculations and proposed tests.

Use short section titles for the numbered outline. The site numbers top-level sections, so omit numbers from the titles. Use subheadings for details. For a comparison, keep the table narrow enough for a phone. When converting approved Markdown to MDX, use a native `<table>` with a caption and scoped header cells. The MDX setup does not parse pipe tables.

## Validate a draft

Every draft gets an independent check before owner review. Give it to agents that did not write it and ask them to look for claims the evidence cannot carry. Include the question, summary, key finding and caption, which readers see first. If any of them changes after the check, check it again. For a long report, split the claims by subject so each agent can open every source in its part.

1. Check each material claim against the cited passage, including any version or date limits. Trace a public example back to its original records.
2. Replace aggregators, rankings, mirrors, paywalled statements and secondary summaries with a public primary source. If none exists, remove the claim.
3. Narrow any conclusion that is broader than its evidence. Look for ratings without a scoring method, comparisons the sources never made and a single figure standing in for a trend.
4. For a Field note or an Experiment, check each result against the linked commit, configuration and logs.
5. Save a private note beside the draft in `drafts/`. List what was checked, each change that affects the conclusion, each replaced source and anything left unresolved. Propose the three `credits` sentences for the catalog from that record.

The check covers material claims and the sources behind them. It does not certify every sentence. The owner still reads the sources in the review below.

## Field notes and Experiments

Keep prototype and experiment code in its own public repository. This repository only publishes the write-up. The catalog accepts `study` and `deep-dive` today. Add the new format to the catalog before publishing the first Field note or Experiment.

A **Field note** records what you built or tried, what happened and what you would change. Date it, link the repository and commit, and label it as informal. Describe what you saw. Leave general conclusions to an Experiment or a source review.

An **Experiment** needs a protocol before the run. Commit it to the experiment’s repository so readers can see that it came first.

- The question and the comparison that answers it.
- What stays fixed, what changes and what you will measure.
- The pass mark, and what would stop the run early.

Afterwards, publish the code, configuration and logs. Report every run with its cost, including failed and abandoned ones. Keep the result separate from your reading of it. State what agents did and what you did.

## Review and publish a study

This is a public repository. Only grant write and deployment access to the owner. Keep unpublished work in the ignored root `drafts/` directory or outside this checkout. Never put drafts under `public/`, import them into the app or include them in a public pull request. Git ignores do not protect files already tracked.

1. Start from the validation note. Open each link signed out. Check that the cited passage supports the claim, including any version or date limits. Check the agent’s interpretation, image rights and attribution. Set `reviewed` to the date the sources were checked. The owner approves the study before it goes into any tracked file.
2. Convert the approved text to trusted MDX in `content/published/`. MDX can run code, so inspect any markup before importing it. Use an existing study as a template. The numbers in `<Heading n={1} />` and `<Cite n={1} />` refer to the outline and reference lists, starting at one. Place `<Diagram />` at the figure position.
3. Add the metadata to [the catalog](lib/catalog.ts). Set `format` to `"study"` or `"deep-dive"`. Both use the same study URLs, bookmark IDs and publication process. The library and Saved show the format selector once both formats are published. Set `program`. List in `basis` only the kinds of claim the piece makes. Write `credits` as three short sentences in your own voice: what agents did, what you did and what was checked. The study page shows all three under “About this piece”. Only `sr-001` through `sr-004` have `null` because no record was kept. Choose a permanent, unique ID such as `sr-005`. Keep it when changing the title or URL so bookmarks and discussion remain attached. Never recycle an ID.
4. Explicitly import the MDX in [the publication list](lib/publication.ts). Add custom art in [the drawing module](lib/plates.ts).
5. Review the local build and the Git file list before publishing. The app generates only listed study URLs. The library searches the catalog, including the program, question, finding, tags, headings and source names. Files in a public commit are public even if the site never displays them.

## Enable private discussions

The public pages work with both environment variables unset. The steps below are for the owner when ready to enable the service.

1. On a dedicated Supabase project, run [the migration](supabase/migrations/202612150001_discussion.sql) once as the database owner in the SQL Editor. Keep `research_private` outside the Data API's exposed schemas. The browser needs access only to the two public tables, subject to [row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security).
2. In Auth settings, enable email, disable new user sign-ups and anonymous sign-ins, and leave unused providers off. Use [magic links](https://supabase.com/docs/guides/auth/auth-email-passwordless) with the standard confirmation URL template. Sign-in requests use `shouldCreateUser: false`. Having an Auth account alone grants no discussion access.
3. Set the Site URL to the trusted site origin. In [URL Configuration](https://supabase.com/docs/guides/auth/redirect-urls), allow the exact origins and paths used for sign-in, including `/`, `/saved`, `/about` and published `/studies/<slug>` URLs. For a local test project, use `http://127.0.0.1:3000/**`. Use exact HTTPS URLs for production. Open links on the machine running the preview when testing loopback.
4. Configure [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) and a verified sender before inviting anyone outside the Supabase project team. Keep SMTP credentials in Supabase. Check the invitation and magic-link templates and disable tracking that rewrites sign-in links.
5. Copy `.env.example` to `.env.local` if that file does not exist. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the project. Only use the publishable key. Never use a service-role key, secret key or database password in the app. Restart development or rebuild for production after changes. These two public values are bundled at build time.
6. When ready to send mail, use **Authentication → Users → Invite user** for the owner and each colleague. Use the Auth user UUID from the dashboard to add each member in the SQL Editor. Replace the placeholders before running this statement.

```sql
insert into public.discussion_members (id, display_name)
values ('USER_UUID_HERE', 'Display name')
on conflict (id) do update
set display_name = excluded.display_name, active = true;
```

Only active members can read the group’s display names and comments. Display names should be suitable for the group. Sign in again or reload after a membership change. Use **Refresh** in the discussion to load replies. To revoke access without deleting comments, run the following in the SQL Editor.

```sql
update public.discussion_members set active = false where id = 'USER_UUID_HERE';
```

The owner has the same comment permissions as other readers. Publishing and membership administration happen outside the website.

## Verify locally without sending email

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:browser
```

- The database tests use an in-memory PostgreSQL instance via PGlite with a test Auth schema. They exercise the migration under separate identities, including revocation, cross-article replies, spoofing and forbidden edits.
- The browser suite uses installed Google Chrome by default. Alternatively, install Playwright Chromium and set `CHROME_CHANNEL=chromium`. Stop any running development server first. The tests start a production preview on loopback port 3101 and a test development server on 3102. The latter uses a dummy local URL and Playwright intercepts Auth and data requests. No sign-in shortcut ships with the app.
- For the live check, use a signed-out browser and two separate invited accounts on a phone and laptop. Confirm private content is absent for guests. Post, reply, edit, refresh, change articles and sign out. Check that neither person can edit the other’s text. Revoke one account and confirm its next request cannot read or write. The offline tests do not verify actual mail, redirects or hosted API configuration.
