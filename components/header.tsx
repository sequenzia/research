"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, UserRound } from "lucide-react";
import { useAccess } from "./access";

export function Header() {
  const pathname = usePathname();
  const { user, open } = useAccess();
  return (
    <header className="site-head">
      <div className="wrap bar">
        <Link href="/" className="brand">
          <svg aria-hidden="true" width="34" height="34" viewBox="0 0 36 36" fill="currentColor">
            <path d="M1 10 18 1l17 9-17 9zM1 18l5-2.6 12 6.4 12-6.4 5 2.6-17 9zM1 26l5-2.6 12 6.4 12-6.4 5 2.6-17 9z"/>
          </svg>
          <span>Sequenzia <span>Research</span></span>
        </Link>
        <nav aria-label="Primary">
          <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>Library</Link>
          <Link href="/about" aria-current={pathname === "/about" ? "page" : undefined}>About</Link>
          <Link href="/saved" aria-current={pathname === "/saved" ? "page" : undefined}><Bookmark size={16}/>Saved</Link>
        </nav>
        <button className="outline account" onClick={open}><UserRound size={17}/>{user ? "Account" : "Sign in"}</button>
      </div>
    </header>
  );
}
