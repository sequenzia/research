import type { Metadata } from "next";
import Link from "next/link";
import { Access } from "@/components/access";
import { Header } from "@/components/header";
import { PortfolioLink } from "@/components/portfolio-link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Sequenzia Research", template: "%s · Sequenzia Research" },
  description: "How AI agents do real work and which checks make the result trustworthy. Studies researched with AI agents and checked against public sources.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Access>
          <Header />
          <main id="main">{children}</main>
          <footer className="wrap">
            <Link href="/">Sequenzia Research</Link>
            <Link href="/about">About the library</Link>
            <PortfolioLink />
          </footer>
        </Access>
      </body>
    </html>
  );
}
