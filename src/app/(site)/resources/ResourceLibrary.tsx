"use client";

import { useState } from "react";
import { ArticleCard } from "@/components/blocks/ArticleCard";
import { SectionDivider } from "@/components/ui/SectionDivider";
import { inputCls } from "@/components/ui/FormField";
import { articles, sabbathResources, recommendedReading } from "@/content/articles";

export function ResourceLibrary() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const matches = (...fields: string[]) =>
    !q || fields.some((f) => f.toLowerCase().includes(q));

  const foundArticles = articles.filter((a) => matches(a.title, a.excerpt, a.category));
  const foundResources = sabbathResources.filter((r) => matches(r.title, r.description, r.type));
  const foundBooks = recommendedReading.filter((b) => matches(b.title, b.author, b.blurb));
  const nothing = !foundArticles.length && !foundResources.length && !foundBooks.length;

  return (
    <div>
      {/* Simple search */}
      <div className="max-w-md mx-auto mb-14">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search resources…"
          aria-label="Search resources"
          className={`${inputCls} w-full text-center`}
        />
      </div>

      {nothing && (
        <p className="font-serif italic text-xl text-charcoal/60 text-center py-10">
          Nothing found — try a different word.
        </p>
      )}

      {/* Articles */}
      {foundArticles.length > 0 && (
        <div className="mb-16">
          <SectionDivider text="Articles" />
          <div className="grid gap-8 md:grid-cols-3">
            {foundArticles.map((article) => (
              <ArticleCard key={article.slug} article={article} />
            ))}
          </div>
        </div>
      )}

      {/* Sabbath Resources */}
      {foundResources.length > 0 && (
        <div id="sabbath" className="mb-16 scroll-mt-24">
          <SectionDivider text="Sabbath Resources" />
          <div className="grid gap-8 md:grid-cols-3">
            {foundResources.map((resource) => (
              <a
                key={resource.title}
                href={resource.href}
                target={resource.href.endsWith(".pdf") ? "_blank" : undefined}
                className="bg-white border border-gray-200 shadow-xl rounded p-8 block hover:border-gold transition-colors"
              >
                <p className="font-sans text-[11px] tracking-[0.25em] uppercase text-gold mb-3">
                  {resource.type}
                </p>
                <h3 className="font-serif text-2xl font-medium leading-snug mb-3">
                  {resource.title}
                </h3>
                <p className="font-serif text-[17px] leading-relaxed text-charcoal/75">
                  {resource.description}
                </p>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Recommended Reading */}
      {foundBooks.length > 0 && (
        <div>
          <SectionDivider text="Recommended Reading" />
          <div className="grid gap-8 md:grid-cols-3">
            {foundBooks.map((book) => (
              <div key={book.title} className="bg-white border border-gray-200 shadow-xl rounded p-8">
                <h3 className="font-serif text-2xl font-medium leading-snug">{book.title}</h3>
                <p className="font-sans text-[11px] tracking-[0.2em] uppercase text-charcoal/50 mt-1 mb-3">
                  {book.author}
                </p>
                <p className="font-serif text-[17px] leading-relaxed text-charcoal/75">
                  {book.blurb}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
