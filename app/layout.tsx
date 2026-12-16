import type { Metadata } from "next";
import Link from "next/link";
import { Access } from "@/components/access";
import { Header } from "@/components/header";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Sequenzia Research", template: "%s · Sequenzia Research" },
  description: "Explore studies on AI, developer tools and interface design. AI agents research new studies using publicly available sources.",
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
          </footer>
        </Access>
      </body>
    </html>
  );
}
