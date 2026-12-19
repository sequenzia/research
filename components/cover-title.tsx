import type { Study } from "@/lib/catalog";

// Night Shift prints belong on the covers. The article's explanatory figure
// and its caption are still supplied by the publication.
export const prints: Partial<Record<Study["art"], { highlight: string; alt: string }>> = {
  autonomy: {
    highlight: "autonomous",
    alt: "An engineer watches a scanner light up one gold cube on a circular track of blue cubes.",
  },
  trials: {
    highlight: "Autonomous R&D",
    alt: "An engineer watches three paths of light branch through prisms. A gold beam reaches a sensor on the right.",
  },
  domains: {
    highlight: "Fine-tuning",
    alt: "An engineer moves one gold slider, lighting up a few connections in a violet neural network.",
  },
  factory: {
    highlight: "Factories",
    alt: "An engineer watches two robotic arms work on a glowing code module.",
  },
  tuning: {
    highlight: "Fine-tuning",
    alt: "An engineer adjusts a slider that lights up one layer of a suspended model.",
  },
  codex: {
    highlight: "Codex",
    alt: "A programmer sits between server racks encircled by a ribbon of light.",
  },
};

export function AccentTitle({ title, art }: Pick<Study, "title" | "art">) {
  const word = prints[art]?.highlight;
  if (!word) return title;
  const index = title.indexOf(word);
  if (index === -1) return title;
  return <>{title.slice(0, index)}<em>{word}</em>{title.slice(index + word.length)}</>;
}

export function thumbnail(art: Study["art"]) {
  return prints[art] ? `/covers/night-${art}-small.webp` : "/art/" + art;
}
