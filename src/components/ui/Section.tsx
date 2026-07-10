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
  className = "",
}: {
  id?: string;
  children: React.ReactNode;
  width?: Width;
  band?: boolean; // forest-green band section with light text
  className?: string;
}) {
  return (
    <section
      id={id}
      className={`py-16 md:py-24 px-6 md:px-12 scroll-mt-24 ${band ? "bg-forest text-white" : ""} ${className}`}
    >
      <div className={`${widths[width]} mx-auto`}>{children}</div>
    </section>
  );
}
