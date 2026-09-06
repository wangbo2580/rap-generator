"use client";

import { List, X } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { HashLink } from "@/components/ui/HashLink";

const links = [
  { href: "/examples", label: "Examples" },
  { href: "/pricing", label: "Pricing" },
  { href: "/#how-it-works", label: "How it works" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Rap Generator home">
          <Image src="/images/rap-bars-mark.png" alt="" width={54} height={54} priority />
          <span>Rap<br />Generator</span>
        </Link>
        <nav className="desktop-nav" aria-label="Primary navigation">{links.map((link) => <HashLink key={link.href} href={link.href}>{link.label}</HashLink>)}</nav>
        <div className="header-actions">
          <Link className="login-button" href="/api/auth/login?returnTo=%2F">Log in</Link>
          <button className="menu-button" type="button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen((value) => !value)}>{open ? <X size={24} weight="bold" /> : <List size={24} weight="bold" />}</button>
        </div>
      </header>
      {open ? <nav className="mobile-nav" aria-label="Mobile navigation">{links.map((link) => <HashLink key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</HashLink>)}<HashLink href="/#studio" onClick={() => setOpen(false)}>Write my rap</HashLink></nav> : null}
    </>
  );
}
