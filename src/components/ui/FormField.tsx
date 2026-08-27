export const inputCls =
  'w-full border border-gray-300 bg-white px-4 py-3 font-serif text-[17px] text-charcoal focus:outline-none focus:border-forest transition-colors';

export function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block font-sans text-[13px] tracking-[0.15em] uppercase text-charcoal/70 mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}
