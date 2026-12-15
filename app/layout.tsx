import type { Metadata } from "next";
import Link from "next/link";
import { Access } from "@/components/access";
import { Header } from "@/components/header";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Sequenzia Research", template: "%s · Sequenzia Research" },
  description: "An independent library of studies on AI agents, developer tools and interface design.",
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
