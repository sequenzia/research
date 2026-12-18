import { ArrowUpRight } from "lucide-react";

export function PortfolioLink({ children }: { children?: React.ReactNode }) {
  return (
    <a href="https://sequenzia.com/">
      {children ?? <>Portfolio<ArrowUpRight size={15} aria-hidden="true" /></>}
    </a>
  );
}
