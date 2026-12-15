import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata = { title: "About" };
export default function About() {
  return (
    <article className="wrap about prose">
      <p className="eyebrow">About the library</p>
      <h1>Sequenzia Research</h1>
      <p>This is a collection of short studies about how software works. The first set follows AI agents from the interface you see to the code that decides what happens next.</p>
      <h2>How to read a study</h2>
      <p>Each study opens with a question and a finding. The diagrams are conceptual, and the examples are design exercises you can try. The review date tells you when the linked documentation was checked.</p>
      <h2>Reading together</h2>
      <p>Anyone can read and bookmark a study. Saved studies stay in your browser. A small group of invited readers can sign in to discuss each article privately. Only the person who wrote a comment can edit it.</p>
      <Link href="/#library" className="primary">Explore the library <ArrowRight size={18}/></Link>
    </article>
  );
}
