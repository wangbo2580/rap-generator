import Link from "next/link";
import { CookieSettingsButton } from "@/components/ui/CookieSettingsButton";

const tools = [["AI rap", "/ai-rap-generator"], ["Rap song", "/rap-song-generator"], ["AI rap song", "/ai-rap-song-generator"], ["Birthday rap", "/birthday-rap-generator"], ["Tribute rap", "/tribute-rap-generator"], ["Friend-group rap", "/friend-group-rap-generator"], ["Rap lines", "/rap-line-generator"], ["Rap hooks", "/rap-hook-generator"], ["Rap verses", "/rap-verse-generator"], ["Rap lyrics", "/rap-lyrics-generator"], ["Freestyle practice", "/freestyle-rap-generator"], ["Rap battle", "/rap-battle-generator"], ["Diss track", "/diss-track-generator"], ["Rap name", "/rap-name-generator"]];
const legal = [["Privacy", "/privacy"], ["Terms", "/terms"], ["Acceptable Use", "/acceptable-use"], ["Refunds", "/refund"], ["Cookies", "/cookie-policy"], ["Copyright", "/copyright"], ["AI disclaimer", "/disclaimer"], ["Contact", "/contact"]];

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div><p className="footer-brand">Rap Generator</p><p>Turn real moments into editable bars. Add audio only when the words feel right.</p><p className="footer-operator">Operated by an individual based in China.</p></div>
        <div><strong>Tools</strong>{tools.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</div>
        <div><strong>Learn</strong><Link href="/examples">Examples</Link><Link href="/pricing">Pricing</Link><Link href="/license">Usage rights</Link><Link href="/faq">FAQ</Link></div>
        <div><strong>Legal</strong>{legal.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</div>
      </div>
      <div className="footer-bottom"><span>© 2026 Rap Generator. AI-assisted drafts require review.</span><div><CookieSettingsButton /><a href="mailto:support@rapgenerator.tools">support@rapgenerator.tools</a></div></div>
    </footer>
  );
}
