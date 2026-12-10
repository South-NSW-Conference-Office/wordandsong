export const inputCls =
  'w-full border border-charcoal/25 bg-white px-3.5 py-2.5 font-serif text-[17px] text-charcoal focus:outline-none focus:border-forest transition-colors';

export function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block font-sans text-[12px] tracking-[0.15em] uppercase text-charcoal/70 mb-1 md:text-[13px]">
        {label}
      </label>
      {children}
    </div>
  );
}
