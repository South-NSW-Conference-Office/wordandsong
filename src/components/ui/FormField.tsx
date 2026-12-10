export const inputCls =
  'w-full border border-charcoal/25 bg-white px-3.5 py-2.5 font-serif text-[17px] text-charcoal focus:outline-none focus:border-forest transition-colors';

// The label wraps its field, which is what ties the two together: a screen
// reader announces the label on the field, and clicking the label focuses it.
export function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block font-sans text-[12px] tracking-[0.15em] uppercase text-charcoal/70 mb-1 md:text-[13px]">
        {label}
      </span>
      {children}
    </label>
  );
}
