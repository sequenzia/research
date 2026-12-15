import { Library } from "@/components/library";

export const metadata = { title: "Saved studies", robots: { index: false } };
export default function Saved() {
  return <Library savedOnly />;
}
