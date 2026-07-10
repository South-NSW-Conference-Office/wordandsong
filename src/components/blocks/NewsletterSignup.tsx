"use client";

import { useState } from "react";
import { inputCls } from "@/components/ui/FormField";

/**
 * PLACEHOLDER — no email provider is connected yet.
 * Submissions open a pre-filled email to the ministry inbox until a
 * newsletter service (e.g. Mailchimp) is wired in.
 */
export function NewsletterSignup({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    window.location.href = `mailto:wordandsong@outlook.com?subject=${encodeURIComponent(
      "Newsletter signup"
    )}&body=${encodeURIComponent(`Please add me to the Word & Song newsletter: ${email}`)}`;
  };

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
          className="font-sans text-[11px] tracking-[0.2em] uppercase px-5 border border-gold bg-gold text-white hover:bg-gold/90 transition-colors"
        >
          Sign Up
        </button>
      </div>
      {!compact && (
        <p className="font-sans text-[11px] text-charcoal/50 mt-3 text-center">
          Occasional letters. No noise. Unsubscribe anytime.
        </p>
      )}
    </form>
  );
}
