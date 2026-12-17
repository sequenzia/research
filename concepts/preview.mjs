// Stage Synapse locally. The public application never imports the concept.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("..", import.meta.url));
const target = join(root, ".local/design-review");
function copy(src, dst = src) {
  cpSync(join(root, src), join(target, dst), { recursive: true });
}
function patch(file, replacements) {
  const path = join(target, file);
  let source = readFileSync(path, "utf8");
  for (const [pattern, replacement] of replacements) {
    const result = source.replace(pattern, replacement);
    if (result === source) throw Error(`Check the Synapse preview against ${file}: missing ${pattern}`);
    source = result;
  }
  writeFileSync(path, source);
}

// Refresh generated sources, including deletions, without touching the main
// checkout's build, local environment or drafts.
mkdirSync(target, { recursive: true });
for (const dir of ["app", "components", "lib", "content/published", "concepts", "public/covers"]) {
  rmSync(join(target, dir), { recursive: true, force: true });
}
for (const path of ["tsconfig.json", "mdx-components.tsx", "components", "lib", "content/published",
  "app/about", "app/art", "app/saved", "app/studies", "app/layout.tsx", "app/not-found.tsx",
  "app/icon.svg", "app/globals.css"]) copy(path);
copy("next.config.mjs", "site.config.mjs");
copy("concepts/preview.config.mjs", "next.config.mjs");
patch("next.config.mjs", [['"../next.config.mjs"', '"./site.config.mjs"']]);
copy("concepts/assets", "public/covers");
copy("concepts/home.tsx", "app/page.tsx");
for (const file of ["link.tsx", "cover.tsx", "particles.tsx", "illustrations.tsx", "illustrations.css", "synapse.css", "study-hero.tsx",
  "study-hero.css", "studio.tsx", "studio.css", "sculptures.ts", "cube-layouts.mjs"]) {
  copy("concepts/" + file);
}

// Keep the current site shell, metadata, reading tools and publication list.
// Only the two openings and the local Studio controls differ from the site.
const link = ['"next/link"', '"@/concepts/link"'];
patch("app/layout.tsx", [
  [`import "./globals.css";`, `import { Studio, StudioToggle } from "@/concepts/studio";
import "./globals.css";
import "@/concepts/synapse.css";
import "@/concepts/study-hero.css";
import "@/concepts/studio.css";
import "@/concepts/illustrations.css";`],
  ["metadata: Metadata = {", '$&\n  robots: { index: false, follow: false },'],
  ["<body>", "<body><Studio>"],
  ["</body>", "</Studio></body>"],
  ["</footer>", "<StudioToggle/></footer>"],
  link,
]);
for (const file of ["components/header.tsx", "app/about/page.tsx", "app/not-found.tsx"]) {
  patch(file, [link]);
}
patch("components/library.tsx", [
  link,
  ['"use client";', '$&\nimport { Artwork } from "@/concepts/particles";'],
  [/<div className=\{"paper " \+ study.art\}.*?\/>/, '<Artwork art={study.art} card/>'],
]);
patch("app/studies/[slug]/page.tsx", [
  link,
  ['import { StudyMark } from "@/components/study-mark";', 'import { StudyHero } from "@/concepts/study-hero";'],
  // Keep the site's byline verbatim inside the Synapse hero.
  [/<div className="toolbar">[\s\S]*?(?=<div className="byline">)/, '<StudyHero study={study}>\n        '],
  [/<\/div>\s*<StudyMark art=\{study.art\}\/>\s*<\/header>/, '</StudyHero>\n      <div className="reading-grid">'],
  [/\s*<div className="question">.*?\{study.question\}.*?<\/div>/, ""],
]);

if (process.argv.includes("--prepare")) process.exit(0);
const env = { ...process.env, NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "" };
const next = (...args) => {
  const result = spawnSync(process.execPath, [join(root, "node_modules/next/dist/bin/next"), ...args], {
    cwd: target, stdio: "inherit", env,
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
};
const dev = process.argv.includes("--dev");
if (!dev) next("build");
next(dev ? "dev" : "start", "--hostname", "127.0.0.1", "--port", process.env.PORT || "3030");
