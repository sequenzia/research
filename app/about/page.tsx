import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PortfolioLink } from "@/components/portfolio-link";
import { OverviewVideo } from "./overview-video";

export const metadata = { title: "About" };
export default function About() {
  return (
    <article className="wrap about prose">
      <p className="eyebrow">About the library</p>
      <h1>Sequenzia Research</h1>
      <p>I’m <PortfolioLink>Stephen Sequenzia</PortfolioLink>. I research how AI agents do real work and which checks make the result trustworthy. I write for engineers and technical leads deciding how to use these tools.</p>
      <OverviewVideo />
      <p>Short studies focus on one question. A Deep Dive follows a decision through real examples, compares approaches and explains where the evidence runs out.</p>
      <h2 id="method">How I publish</h2>
      <p>I choose the questions and direct AI agents to do the reading. They work only from sources anyone can open: papers, specifications, documentation and public code. Before a new piece goes live, agents that did not write the draft check its claims against those sources. I review the result and decide what to publish.</p>
      <p>Each piece ends with a short account of what the agents did, what I did and what was checked.</p>
      <h2>How to read a finding</h2>
      <p>A finding combines evidence with interpretation. For example, a specification might describe how an agent requests permission. Where to put the approval button is a design judgment.</p>
      <p>Follow a numbered citation to check a claim against the original source. Diagrams illustrate ideas, and suggested tests are exercises you can try. The date under the title tells you when the sources were last checked.</p>
      <h2>Reviews and first-hand work</h2>
      <p>A study or a Deep Dive is a review of public sources. It reports no tests of my own.</p>
      <p>Two more formats will cover work I do myself.</p>
      <ul>
        <li><strong>Field note.</strong> An informal, dated account of something I built or tried.</li>
        <li><strong>Experiment.</strong> A test whose question and pass mark I write down before the run. Its code, configuration and logs will be public.</li>
      </ul>
      <h2 id="basis">What a claim rests on</h2>
      <p>Each piece names the kinds of claim it makes.</p>
      <ul>
        <li><strong>Reported.</strong> A public source says so. The citation sits beside the claim.</li>
        <li><strong>Interpreted.</strong> My reading of the sources. The sentence says it is mine.</li>
        <li><strong>Recomputed.</strong> Arithmetic on published figures, with the steps shown.</li>
        <li><strong>Observed.</strong> Something I saw first-hand while building or using a tool. It belongs in a Field note.</li>
        <li><strong>Measured.</strong> The result of an Experiment, linked to the code, configuration and logs that produced it.</li>
      </ul>
      <h2>Reading together</h2>
      <p>Anyone can read and bookmark a study. Saved studies stay in your browser. Discussion under each study is by invitation and switched off for now.</p>
      <Link href="/#library" className="primary">Explore the library <ArrowRight size={18}/></Link>
    </article>
  );
}
