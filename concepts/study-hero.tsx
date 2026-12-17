import { ArrowLeft, BookOpen, MessageCircle } from "lucide-react";
import { formats, type Study } from "@/lib/catalog";
import { Save } from "@/components/saved";
import Link from "./link";
import { AccentTitle } from "./cover";
import { Artwork } from "./particles";

export function StudyHero({ study, children }: { study: Study; children: React.ReactNode }) {
  return (
    <header className="study-hero">
      <div className="wrap hero-stage">
        <div className="hero-path">
          <Link href="/#library"><ArrowLeft size={16}/>Library</Link>
          <span>{study.id}</span>
        </div>
        <div className="study-title">
          <p className="eyebrow">
            <span>{formats[study.format]}</span>
            {study.tags.slice(0, 2).map(tag => <span key={tag}>{tag}</span>)}
          </p>
          <h1><AccentTitle title={study.title} art={study.art}/></h1>
          <p className="hero-question"><span className="sr">Research question </span>{study.question}</p>
        </div>
        <Artwork art={study.art}/>
      </div>
      <div className="hero-strip">
        <div className="wrap hero-tools">
          {children}
          <div className="toolbar">
            <a href="#references"><BookOpen size={16}/>{study.sources.length} sources</a>
            <Save label id={study.id} title={study.title}/>
            <a href="#discussion"><MessageCircle size={17}/><span>Discussion</span></a>
          </div>
        </div>
      </div>
    </header>
  );
}
