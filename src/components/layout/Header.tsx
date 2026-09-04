"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "@/content/site";

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  /**
   * /sabbatical drops out of `sticky` and sits in normal flow, so scrolling
   * carries it off the top of its own accord and the page's sticky
   * Worship/Teaching bar pins in its place. The tabs appear to push the header
   * up, because they genuinely do — it is one scroll, no listener and no
   * transform, so there is nothing to lag behind the finger.
   *
   * An earlier version animated the header away on a scroll listener. It
   * worked, but the transform ran on its own 300ms clock and always trailed
   * the scroll.
   *
   * Deliberately not site-wide: everywhere else the header is the only
   * navigation on screen, and this page only gets away with it because the tab
   * bar replaces it.
   */
  const scrollsAway = pathname === "/sabbatical";

  return (
    <header
      className={`${
        scrollsAway ? "relative" : "sticky top-0"
      } z-50 bg-cream/95 backdrop-blur border-b border-charcoal/10`}
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between px-6 md:px-12 h-16">
        <Link href="/" className="flex items-center" onClick={() => setOpen(false)}>
          <Image
            src="/images/logo.png"
            alt="Word & Song"
            width={580}
            height={159}
            className="w-32 object-contain brightness-0 opacity-75"
            priority
          />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-6">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`font-sans text-[11px] tracking-[0.2em] uppercase transition-colors pb-0.5 border-b ${
                isActive(item.href)
                  ? "text-charcoal border-gold"
                  : "text-charcoal/70 border-transparent hover:text-charcoal"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Mobile hamburger */}
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="lg:hidden flex flex-col justify-center items-center gap-[5px] w-10 h-10"
          onClick={() => setOpen(!open)}
        >
          <span className={`block w-6 h-[1.5px] bg-charcoal transition-transform ${open ? "translate-y-[6.5px] rotate-45" : ""}`} />
          <span className={`block w-6 h-[1.5px] bg-charcoal transition-opacity ${open ? "opacity-0" : ""}`} />
          <span className={`block w-6 h-[1.5px] bg-charcoal transition-transform ${open ? "-translate-y-[6.5px] -rotate-45" : ""}`} />
        </button>
      </div>

      {/* Mobile full-screen overlay.

          Positioned `absolute` against the header, not `fixed` against the
          viewport: the header's `backdrop-blur` makes it the containing block
          for fixed descendants (backdrop-filter, like filter/transform, does
          that per spec), so `fixed inset-0 top-16` resolved inside the 4rem
          header and collapsed to a zero-height strip — the menu opened but
          painted nothing. `top-full` pins the panel to the header's bottom
          edge and the calc height fills the rest of the viewport; the sticky
          header is a positioned ancestor, so this works whether or not the
          browser applies the containing-block rule. */}
      {open && (
        <div className="lg:hidden absolute inset-x-0 top-full h-[calc(100dvh-4rem)] bg-forest z-40 overflow-y-auto">
          <nav className="flex flex-col items-center gap-7 py-16">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`font-serif text-2xl transition-colors ${
                  isActive(item.href) ? "text-gold" : "text-white hover:text-gold"
                } md:text-3xl`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
