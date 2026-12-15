import Link from "next/link";
import { ArrowRight, Clock3 } from "lucide-react";
import { featured } from "@/lib/catalog";
import { Library } from "@/components/library";

export default function Home() {
  return (
    <>
      <section className="feature">
        <div className="wrap lead">
          <div className="feature-copy">
            <p className="eyebrow">Featured study</p>
            <h1>Mapping the<br/>Codex ecosystem</h1>
            <p className="deck">{featured.summary}</p>
            <div className="actions">
              <Link className="primary" href={"/studies/" + featured.slug}>Read study <ArrowRight size={19}/></Link>
              <span className="duration"><Clock3 size={16}/>{featured.minutes} min read</span>
            </div>
          </div>
          <div className="blueprint" role="img" aria-label={featured.caption} />
        </div>
      </section>
      <Library />
    </>
  );
}
