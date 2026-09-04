import type { Article } from "@/content/articles";

export function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="bg-white border border-gray-200 shadow-xl rounded p-8 flex flex-col">
      <p className="font-sans text-[11px] tracking-[0.25em] uppercase text-gold mb-3">
        {article.category}
      </p>
      <h3 className="font-serif text-xl font-medium leading-snug mb-3 md:text-2xl">{article.title}</h3>
      <p className="font-serif text-[15px] leading-relaxed text-charcoal/75 flex-1 md:text-[17px]">
        {article.excerpt}
      </p>
      <p className="font-sans text-[11px] tracking-[0.2em] uppercase text-charcoal/50 mt-6">
        Coming soon
      </p>
    </article>
  );
}
