# Research

**Status — Planning.** This project will bring research articles together in a searchable library. Anyone will be able to read published studies without an account.

## Reading and discussion

Readers will be able to start with a featured study, browse short summaries by tag, or search the collection. Each article will open with the research question and key finding. A section outline, captioned figures, and linked references will help readers explore the evidence.

Each article will have a separate discussion thread. Only the author and invited participants will be able to post, and each person will be able to edit only their own comments.

## Proposed stack

- **Next.js on Vercel** to pre-render published articles.
- **MDX** to write articles in Markdown and embed interactive figures where useful.
- **Supabase Auth and Postgres** for email invitations, passwordless sign-in, and row-level access rules for membership and comments.

## First milestone

Prepare one complete study with a captioned figure, linked citations, and a working discussion. Test it on a phone and a laptop with one invited colleague. Verify that anyone can read the study, only invited participants and the author can post, and neither person can edit the other's comments.
