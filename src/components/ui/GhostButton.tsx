import Link from "next/link";

type Variant = "dark" | "light" | "solid";

const variants: Record<Variant, string> = {
  dark: "border border-charcoal text-charcoal hover:bg-charcoal hover:text-white",
  light: "border border-white text-white hover:bg-white hover:text-charcoal",
  solid: "bg-forest text-white border border-forest hover:bg-forest/90",
};

export function GhostButton({
  href,
  children,
  variant = "dark",
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-block font-sans text-[12px] tracking-[0.2em] uppercase px-8 py-3 transition-colors ${variants[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}
