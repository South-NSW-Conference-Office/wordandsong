export const inputCls =
  'w-full border border-gray-300 bg-white px-4 py-3 font-serif text-[17px] text-charcoal focus:outline-none focus:border-forest transition-colors';

/** Same as inputCls, but flagged. Pair with `error` on FormField. */
export const inputErrorCls =
  'w-full border border-red-400 bg-white px-4 py-3 font-serif text-[17px] text-charcoal focus:outline-none focus:border-red-500 transition-colors';

export function FormField({
  label,
  error,
  hint,
  htmlFor,
  children,
}: {
  label: string;
  /** Validation message. Shown below the field and announced to screen readers. */
  error?: string;
  /** Static guidance shown when there is no error. */
  hint?: string;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="block font-sans text-[13px] tracking-[0.15em] uppercase text-charcoal/70 mb-1.5"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p role="alert" className="mt-1.5 font-sans text-[12px] text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 font-sans text-[12px] text-charcoal/50">{hint}</p>
      ) : null}
    </div>
  );
}
