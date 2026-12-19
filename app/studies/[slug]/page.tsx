import type { ComponentProps } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, BookOpen, CirclePlay, Clock3, MessageCircle } from "lucide-react";
import { Discussion } from "@/components/discussion";
import { Outline } from "@/components/outline";
import { SourcePreview } from "@/components/source-preview";
import { AccentTitle } from "@/components/cover-title";
import { StudyMark } from "@/components/study-mark";
import { Save } from "@/components/saved";
import { bodies } from "@/lib/publication";
import { bases, formats, programs, studies } from "@/lib/catalog";

export const dynamicParams = false;
export const generateStaticParams = () => studies.map(({ slug }) => ({ slug }));
type Props = PageProps<"/studies/[slug]">;
async function resolve({ params }: Props) {
  const { slug } = await params;
  return studies.find(study => study.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const study = await resolve(props);
  return { title: study.title, description: study.summary };
}

export default async function Article(props: Props) {
  const study = await resolve(props);
  const Body = bodies[study.id];
  const deepDive = study.format === "deep-dive";
  const text = (
    <div className="prose">
      <Body components={{
        Heading: ({ n }: { n: number }) => <h2 id={"section-"+n}>{study.outline[n-1]}</h2>,
        Cite: ({ n }: { n: number }) => <sup>
          <a href={"#ref-"+n} aria-label={"Reference "+n} title={study.sources[n-1][0]}>[{n}]</a>
        </sup>,
        Diagram: () => <figure>
          <div role="img" aria-label={study.caption} className={"paper figure-art "+study.art}
            style={study.art === "codex" || study.art === "factory" || study.art === "tuning" ? undefined : { backgroundImage: "url(/art/"+study.art+")" }} />
          <figcaption><strong>Fig. 1</strong> {study.caption}</figcaption>
        </figure>,
        // Wide code scrolls inside its block, so it must be reachable by keyboard.
        pre: (props: ComponentProps<"pre">) => <pre tabIndex={0} {...props} />,
      }}/>
    </div>
  );
  return (
    <article className="study" data-art={study.art} data-format={study.format}>
      <div className="toolbar">
        <Link href="/#library"><ArrowLeft size={16}/>Library</Link>
        <span>{study.id}</span>
      </div>
      <div className="reading-grid">
        <header className="study-title">
          <div>
            <div className="headline">
              <p className="eyebrow">
                <span>{formats[study.format]}</span>
                {study.tags.slice(0,2).map(tag => <span key={tag}>{tag}</span>)}
              </p>
              <h1><AccentTitle title={study.title} art={study.art}/></h1>
            </div>
            <div className="toolbar">
              <a href="#references"><BookOpen size={16}/>{study.sources.length} sources</a>
              <Save label id={study.id} title={study.title}/>
              <a href="#discussion"><MessageCircle size={17}/>Discussion</a>
            </div>
            <div className="byline">
              <span>By <Link href="/about">Stephen Sequenzia</Link></span>
              <span className="study-meta">
                <span>Sources checked {study.reviewed}</span>
                <span className="duration"><Clock3 size={15}/>{study.minutes} min read</span>
              </span>
            </div>
            <div className="question">
              <span className="sr">Research question </span>
              <p>{study.question}</p>
              {study.video && (
                <div className="study-video">
                  <a href={`https://www.youtube.com/watch?v=${study.video.youtubeId}`}>
                    <CirclePlay size={21} aria-hidden="true"/>Watch on YouTube<ArrowUpRight size={15} aria-hidden="true"/>
                  </a>
                  <small>AI-generated video · {study.video.duration}</small>
                </div>
              )}
            </div>
          </div>
          <StudyMark art={study.art}/>
        </header>
        <Outline headings={study.outline} deepDive={deepDive}/>
        <div className="measure">
          <div className="finding"><span>Key finding</span><p>{study.finding}</p></div>
          {deepDive ? <SourcePreview>{text}</SourcePreview> : text}
          <section id="made" className="made" aria-labelledby="made-title">
            <h2 id="made-title">About this piece</h2>
            <dl>
              <dt>AI agents</dt><dd>{study.credits.agents}</dd>
              <dt>My part</dt><dd>{study.credits.owner}</dd>
              <dt>Checks</dt><dd>{study.credits.checked}</dd>
              <dt>Basis</dt>
              <dd>
                {study.basis.map(basis => bases[basis]).join(", ")}. A review of public sources that reports no tests of my own.{" "}
                <Link href="/about#basis">What the terms mean</Link>
              </dd>
              <dt>Program</dt><dd>{programs[study.program]}</dd>
            </dl>
          </section>
          <section id="references" className="references">
            <h2>Public sources</h2>
            {deepDive && <p>{study.sources.length} sources checked {study.reviewed}. Prices, plans and repository contents can change.</p>}
            <ol>{study.sources.map(([label,href],i) =>
              <li key={href} id={"ref-"+(i+1)}><a href={href}>{label} <ArrowUpRight size={15}/></a></li>)}</ol>
          </section>
          <Discussion id={study.id} />
        </div>
      </div>
    </article>
  );
}
