import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata = { title: "About" };
export default function About() {
  return (
    <article className="wrap about prose">
      <p className="eyebrow">About the library</p>
      <h1>Sequenzia Research</h1>
      <p>We research practical questions about AI, developer tools and interface design.</p>
      <p>Short studies focus on one question. A Deep Dive follows a decision through real examples, compares approaches and explains where the evidence runs out.</p>
      <h2 id="method">How we publish</h2>
      <p>AI agents prepare new studies using only publicly available information. They compare papers, specifications, documentation and code. The site’s owner reviews each draft and its citations and decides what to publish.</p>
      <p>Look for “Research by AI agents” under the title. Our first four studies appear without a byline.</p>
      <h2>How to read a finding</h2>
      <p>A finding combines evidence with interpretation. For example, a specification might describe how an agent requests permission. Where to put the approval button is a design judgment.</p>
      <p>We draw on published work and do not run original experiments. Diagrams illustrate ideas, and suggested tests are exercises you can try. Follow a numbered citation to check a claim against the original source. The date under the title tells you when the sources were last checked.</p>
      <h2>Reading together</h2>
      <p>Anyone can read and bookmark a study. Saved studies stay in your browser. A small group of invited readers can sign in to discuss each article privately. Only the person who wrote a comment can edit it.</p>
      <Link href="/#library" className="primary">Explore the library <ArrowRight size={18}/></Link>
    </article>
  );
}
