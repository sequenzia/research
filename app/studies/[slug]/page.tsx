import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Clock3, MessageCircle } from "lucide-react";
import { Discussion } from "@/components/discussion";
import { Outline } from "@/components/outline";
import { SourcePreview } from "@/components/source-preview";
import { StudyMark } from "@/components/study-mark";
import { Save } from "@/components/saved";
import { bodies } from "@/lib/publication";
import { formats, studies } from "@/lib/catalog";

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
            style={study.art === "codex" || study.art === "factory" ? undefined : { backgroundImage: "url(/art/"+study.art+")" }} />
          <figcaption><strong>Fig. 1</strong> {study.caption}</figcaption>
        </figure>,
      }}/>
    </div>
  );
  return (
    <article className="wrap study" data-art={study.art} data-format={study.format}>
      <div className="toolbar">
        <Link href="/#library"><ArrowLeft size={17}/>Library</Link>
        <Save label id={study.id} title={study.title}/>
        <a href="#discussion"><MessageCircle size={17}/>Discussion</a>
      </div>
      <div className="reading-grid">
        <header className="study-title">
          <div>
            <p className="eyebrow">
              {deepDive && formats[study.format] + " / "}
              {study.tags.slice(0,2).join(" / ")}
            </p>
            <h1>{study.title}</h1>
            <div className="byline">
              {study.researcher === "ai-agent" && <Link href="/about#method">Research by AI agents</Link>}
              <span className="study-meta">
                <span>Sources checked {study.reviewed}</span>
                <span className="duration"><Clock3 size={15}/>{study.minutes} min read</span>
              </span>
            </div>
          </div>
          <StudyMark art={study.art}/>
        </header>
        <Outline headings={study.outline} deepDive={deepDive}/>
        <div className="measure">
          <div className="question"><span>Research question</span><p>{study.question}</p></div>
          <div className="finding"><span>Key finding</span><p>{study.finding}</p></div>
          {deepDive ? <SourcePreview>{text}</SourcePreview> : text}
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
