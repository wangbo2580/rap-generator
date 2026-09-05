import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
export default function NotFound() { return <PageShell><main className="not-found"><p className="plain-eyebrow">404 · Missed beat</p><h1>This page dropped out of the verse.</h1><p>Head back to the generator and turn your own moment into bars.</p><Link className="button button-primary" href="/">Write my rap</Link></main></PageShell>; }
