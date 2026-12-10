"use client";

import { useState } from "react";
import { inputCls } from "@/components/ui/FormField";

type Status = "idle" | "loading" | "success" | "error";

/**
 * Newsletter signup. Posts to /api/newsletter, which records the subscriber
 * (see lib/newsletter.ts) and emails the ministry a notification. `source`
 * labels where the signup came from so the dashboard can tell footer from home.
 */
export function NewsletterSignup({
  compact = false,
  source = "website",
}: {
  compact?: boolean;
  source?: string;
}) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    const website = (e.currentTarget.elements.namedItem("website") as HTMLInputElement)?.value;
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source, website }),
      });
      if (res.ok) {
        setStatus("success");
        setEmail("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <p
        className={
          compact
            ? "font-serif text-[16px] text-white/90"
            : "font-serif text-[19px] text-charcoal text-center"
        }
      >
        Thank you &mdash; you&rsquo;re on the list. Watch your inbox for the next letter.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={compact ? "" : "max-w-md mx-auto"}>
      <div className="flex">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          aria-label="Email address for newsletter"
          className={`${inputCls} flex-1 ${compact ? "bg-white/95" : ""}`}
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="font-sans text-[11px] tracking-[0.2em] uppercase px-5 border border-gold bg-gold text-charcoal hover:bg-gold/90 transition-colors disabled:opacity-60"
        >
          {status === "loading" ? "…" : "Sign Up"}
        </button>
      </div>

      {/* Honeypot — hidden from real users */}
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {status === "error" && (
        <p className={`font-sans text-[11px] mt-2 ${compact ? "text-white" : "text-charcoal text-center"}`}>
          Something went wrong. Please try again.
        </p>
      )}
      {!compact && status !== "error" && (
        <p className="font-sans text-[11px] text-charcoal/65 mt-3 text-center">
          Occasional letters. No noise. Unsubscribe anytime.
        </p>
      )}
    </form>
  );
}
