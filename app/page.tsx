import Link from "next/link";
import { ArrowRight, Clock3 } from "lucide-react";
import { featured, formats } from "@/lib/catalog";
import { Library } from "@/components/library";
import { Save } from "@/components/saved";

export default function Home() {
  const format = featured.format === "study" ? "study" : formats[featured.format];
  return (
    <>
      <section className="feature" aria-labelledby="featured-title">
        <div className="wrap lead">
          <div className="feature-copy">
            <div className="feature-meta">
              <p className="eyebrow">Featured {format}</p>
              <span className="duration"><Clock3 size={15}/>{featured.minutes} min read</span>
            </div>
            <h1 id="featured-title">{featured.title}</h1>
            <p className="deck">{featured.summary}</p>
            <div className="actions">
              <Link className="primary" href={"/studies/" + featured.slug}>Read {format} <ArrowRight size={19}/></Link>
              <Save id={featured.id} title={featured.title} label />
            </div>
          </div>
          <div className="blueprint" role="img" aria-label={featured.caption} />
        </div>
      </section>
      <Library />
    </>
  );
}
