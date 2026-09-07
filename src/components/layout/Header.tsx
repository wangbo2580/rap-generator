"use client";

import { List, X } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { HashLink } from "@/components/ui/HashLink";

const links = [
  { href: "/examples", label: "Examples" },
  { href: "/pricing", label: "Pricing" },
  { href: "/#how-it-works", label: "How it works" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    void fetch("/api/auth/me", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("AUTH_STATUS_UNAVAILABLE");
        const payload = await response.json() as { user?: unknown };
        setSignedIn(Boolean(payload.user));
      })
      .catch(() => setSignedIn(false));
  }, []);

  const logout = async () => {
    const response = await fetch("/api/auth/logout", { method: "POST" });
    if (response.ok) window.location.assign("/");
  };

  return (
    <>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Rap Generator home">
          <Image src="/images/rap-bars-mark.png" alt="" width={54} height={54} priority />
          <span>Rap<br />Generator</span>
        </Link>
        <nav className="desktop-nav" aria-label="Primary navigation">{links.map((link) => <HashLink key={link.href} href={link.href}>{link.label}</HashLink>)}</nav>
        <div className="header-actions">
          {signedIn
            ? <><Link className="account-link" href="/account">Account</Link><button className="login-button" type="button" onClick={logout}>Log out</button></>
            : <Link className="login-button" href="/api/auth/login?returnTo=%2F">Log in</Link>}
          <button className="menu-button" type="button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen((value) => !value)}>{open ? <X size={24} weight="bold" /> : <List size={24} weight="bold" />}</button>
        </div>
      </header>
      {open ? <nav className="mobile-nav" aria-label="Mobile navigation">{links.map((link) => <HashLink key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</HashLink>)}{signedIn ? <Link href="/account" onClick={() => setOpen(false)}>Account</Link> : null}<HashLink href="/#studio" onClick={() => setOpen(false)}>Write my rap</HashLink></nav> : null}
    </>
  );
}
