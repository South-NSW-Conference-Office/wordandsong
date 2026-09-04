import { Section } from "@/components/ui/Section";
import { SectionDivider } from "@/components/ui/SectionDivider";
import { ContactForm } from "@/components/ContactForm";

/**
 * The body of the Contact page, minus its hero, so the one-page home and the
 * standalone /contact route render the identical content.
 *
 * Centred rather than the old form-plus-sidebar split: on the booking page this
 * is the last block, and a two-column layout gave the contact details the same
 * visual weight as the message form. They are now a quiet footer line under it.
 */
export function ContactSection() {
  return (
    <Section width="default">
      <div className="max-w-2xl mx-auto text-center">
        <SectionDivider text="Send a Message" />
        <p className="font-serif text-[13px] md:text-[17px] leading-relaxed text-gray-600 mb-6 md:mb-10">
          Any questions before you apply &mdash; we&apos;ll reply as soon as we
          can.
        </p>

        <ContactForm />
      </div>
    </Section>
  );
}
