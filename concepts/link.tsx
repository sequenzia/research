"use client";

import Link from "next/link";
import { applyChoice, useStudio } from "./studio";

// Ordinary reading uses the same URLs as the main site. Only Studio links
// carry the selected controls, including links to sections of the About page.
export default function PreviewLink({ href, ...props }: React.ComponentProps<typeof Link>) {
  const selection = useStudio();
  if (selection.enabled && typeof href === "string" && href.startsWith("/")) {
    const url = new URL(href, "https://preview.local");
    applyChoice(url, selection);
    href = url.pathname + url.search + url.hash;
  }
  return <Link {...props} href={href}/>;
}
