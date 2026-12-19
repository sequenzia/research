# Research site plan

Sequenzia Research is a practitioner’s lab on AI agent loops and the checks that make them trustworthy. Stephen Sequenzia directs AI agents, builds prototypes and runs experiments, then publishes what holds up. A reader should be able to follow every claim back to something they can check.

The owner agreed this direction on December 16, 2026. Sections marked **locked** change only by owner decision. The rest can flex as the work develops.

## Direction (locked)

- **Thread** — A loop does work, and an independent check decides whether the work counts. Software factories, automated research, optimization loops, fine-tuning and decision models are versions of that problem.
- **Readers** — Engineers and technical leads deciding how to adopt agents and models. Earn their trust through rigor, not volume.
- **Byline** — The owner is named and writes in the first person. Each piece says what agents did, what the owner did and what was checked.

## Standards (locked)

Every claim shows which of five things it rests on.

- **Reported** — A public source says so.
- **Interpreted** — The owner’s reading of the sources.
- **Recomputed** — Arithmetic on published data, with the steps shown.
- **Observed** — Seen first-hand while building or using something.
- **Measured** — The result of an experiment with public artifacts.

Four formats carry the work.

- **Study** — A short review of public sources that answers one question.
- **Deep Dive** — A long review that follows a decision through public examples.
- **Field note** — A first-hand, informal account of something built or tried. Date it and label it as informal.
- **Experiment** — A test whose question and pass mark are written before the run. Its code, configuration and logs are public.

Three rules apply to every format.

- **Validation** — Before publication, agents that did not write the draft check each material claim against its source or artifact. The owner then approves.
- **Video** — A video accompanies a piece and never replaces it. Script it from the approved text and label it as AI-generated. The piece must read complete without it.
- **Upkeep** — A piece is a dated snapshot. Keep one flagship per program current. Link any other outdated piece to its replacement.

## Programs

A program groups pieces along one arc: review, prototype, experiment, video.

- **Software factories** — Maintained. The Deep Dive is published. No prototype is planned.
- **Agent platforms** — Maintained. One consolidated piece on the Codex ecosystem.
- **Fine-tuning** — Active. Two Deep Dives are published: one on mechanics and infrastructure, one on adapting a model to a specialized field. An Experiment comes next.
- **Autonomous Research** — Active. The introductory Study covers evaluation before experimentation. The Deep Dive follows decisions about custom ML models and AI agents. A Study of other engineering disciplines comes next. Platform development belongs in a separate repository.
- **Reading queue** — Agents for optimization and decision models. Open one area at a time with a Deep Dive.

Fine-tuning feeds decision models. Prototype and experiment code lives in its own public repositories. This repository only publishes.

## Sequence

- [x] **Charter** — Align the README, agent rules, owner guide, About page and this plan with the direction above.
- [x] **Content model** — Add program, credits and claim basis to the catalog and show them on each piece. Feature the software factories Deep Dive.
- [x] **Codex consolidation** — Publish one piece under `sr-001` that absorbs the custom agents and ChatKit studies. Remove those two and the agent interfaces study, without redirects. Re-check every source. Never reuse a retired ID.
- [x] **Baseline** — Publish the consolidated piece by hand. Record the time and the errors.
- [x] **Fine-tuning Deep Dive** — Validate the existing draft and publish it.
- [x] **Autonomous Research introduction** — Open the program with “What is autonomous research?” under `sr-007`.
- [x] **Fine-tuning for specialized domains** — Publish a second Deep Dive under `sr-008` that follows astronomy, chip design and guidance, navigation and control.
- [x] **Autonomous R&D** — Publish the Deep Dive on custom ML models and AI agents under `sr-009`.
- [ ] **Fine-tuning Experiment** — Compare an untuned model with LoRA-tuned ones, starting from one of the pilots the two Deep Dives propose. Run small models locally and larger ones on rented GPUs.
- [ ] **Video pilot** — Make an explainer for the software factories Deep Dive. Teasers and full video editions follow.

The catalog grows with the work. Add the Field note format with the first note, the Experiment format with the first Experiment, the video field with the pilot and the replacement link with the first outdated piece that stays published.

## Agreed access rules

- **Reading** — Anyone can read published articles without signing in.
- **Editing and publishing** — Agents prepare private drafts. The owner reviews them and decides what goes live.
- **Commenting** — Discussions stay switched off until readers ask for them. Then start with about five invited colleagues. Only the owner and invited participants can read and post in each article’s thread. Everyone, including the owner, can edit only their own comments. Private discussion is never a source for a study.

## Recommended reading experience

- **Library** — Feature one study. Give each article a short summary and tags, and let readers search the collection.
- **Article** — Explain how the study was prepared and when its sources were checked. Lead with the research question and key finding. Use a comfortable reading column and a section outline. Let wide figures extend beyond the text, with captions beneath them. Link citations to the public references.
- **Discussion** — Give the thread its own section below the article so readers can follow the research without interruption.

## Recommended implementation

1. **Research and review.** Use the [agent brief](../../SETUP.md#research-brief-for-an-ai-agent) and the [validation steps](../../SETUP.md#validate-a-draft). Keep drafts outside this public repository or in the ignored root `drafts/` folder. Check the citations and convert only owner-approved material to [MDX](https://nextjs.org/docs/app/guides/mdx).
2. **Publish.** Use [one Next.js app on Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs) to pre-render approved articles. Exclude drafts from public builds, including search results and direct URLs.
3. **Invite colleagues.** Use Supabase Auth for email invitations and [passwordless sign-in](https://supabase.com/docs/guides/auth/auth-email-passwordless). Configure [outbound email via custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) before inviting people outside the Supabase project team.
4. **Protect the discussion.** Store membership and comments in Supabase Postgres. Enforce membership and comment ownership with [row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security). With private threads, load comments separately after sign-in. Key each thread to a stable article ID so title or URL changes preserve the conversation.

## Before opening discussions

- [ ] Test with one invited colleague on a phone and a laptop. Check that signed-out readers can read the article and open its sources, and that uninvited readers cannot read or post comments.
- [ ] Have the owner and colleague each post a comment. Verify that each can edit their own comment and neither can edit the other's.
