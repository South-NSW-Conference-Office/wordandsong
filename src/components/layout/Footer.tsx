import Image from "next/image";
import Link from "next/link";
import { navItems, site } from "@/content/site";
import { NewsletterSignup } from "@/components/blocks/NewsletterSignup";

export function Footer() {
  return (
    <footer className="bg-forest text-white">
      <div className="max-w-6xl mx-auto px-6 md:px-12 py-14 grid gap-10 md:grid-cols-3">
        <div>
          <Image
            src="/images/logo.png"
            alt="Word & Song"
            width={160}
            height={44}
            className="w-40 object-contain brightness-0 invert opacity-90"
          />
          <p className="font-serif italic text-white/80 mt-4 text-base leading-relaxed md:text-lg">
            Come to Jesus. Find rest.
          </p>
          <a
            href={`mailto:${site.email}`}
            className="inline-block font-sans text-[12px] tracking-[0.05em] text-white/80 hover:text-white underline underline-offset-2 mt-4 py-1"
          >
            {site.email}
          </a>
        </div>

        <nav className="grid grid-cols-2 gap-x-8 gap-y-3 content-start">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="font-sans text-[11px] tracking-[0.2em] uppercase text-white/70 hover:text-white transition-colors py-2"
            >
              {item.label}
            </Link>
          ))}
          {site.social.youtube && (
            <a
              href={site.social.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="font-sans text-[11px] tracking-[0.2em] uppercase text-white/70 hover:text-white transition-colors py-2"
            >
              YouTube
            </a>
          )}
          {site.social.facebook && (
            <a
              href={site.social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="font-sans text-[11px] tracking-[0.2em] uppercase text-white/70 hover:text-white transition-colors py-2"
            >
              Facebook
            </a>
          )}
        </nav>

        <div>
          <p className="font-sans text-[11px] tracking-[0.25em] uppercase text-white/70 mb-4">
            Join the Journey
          </p>
          <NewsletterSignup compact source="footer" />
        </div>
      </div>
      <div className="border-t border-white/15 py-6 text-center">
        <p className="font-sans text-[10px] tracking-[0.2em] uppercase text-white/60">
          &copy; {new Date().getFullYear()} Word &amp; Song. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
