/** One plain address as a person types it: no display name, no list, no line break. */
export type Email = string & { readonly __brand: 'Email' };

// None of whitespace or , ; < > ( ) " \ : [ ], which would turn an address
// header into a display name or a list of recipients.
const PART = '[^\\s@,;<>()"\\\\:[\\]]+';
const EMAIL = new RegExp(`^${PART}@${PART}\\.${PART}$`);

// 254 characters is the longest address SMTP delivers.
export function parseEmail(value: unknown): Email | null {
  return typeof value === 'string' && value.length <= 254 && EMAIL.test(value) ? (value as Email) : null;
}
