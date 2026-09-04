type Width = "narrow" | "default" | "wide";

const widths: Record<Width, string> = {
  narrow: "max-w-2xl",
  default: "max-w-4xl",
  wide: "max-w-6xl",
};

export function Section({
  id,
  children,
  width = "default",
  band = false,
  tight = false,
  className = "",
}: {
  id?: string;
  children: React.ReactNode;
  width?: Width;
  band?: boolean; // forest-green band section with light text
  // Roughly half the vertical padding. For pages that stack several sections
  // in a row, where the full rhythm leaves them reading as disconnected slabs.
  // Off by default — the standard spacing is what the rest of the site uses,
  // and mixing the two within one page looks like a mistake rather than a
  // choice, so set it on every section of a page or none.
  tight?: boolean;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={`${
        tight ? "py-8 md:py-12" : "py-16 md:py-24"
      } px-6 md:px-12 scroll-mt-24 ${band ? "bg-forest text-white" : ""} ${className}`}
    >
      <div className={`${widths[width]} mx-auto`}>{children}</div>
    </section>
  );
}
