import { Section } from "@/components/ui/Section";
import { SectionDivider } from "@/components/ui/SectionDivider";
import { ContactForm } from "@/components/ContactForm";
import { site } from "@/content/site";

/**
 * The message form at the foot of the home page.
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
        <p className="font-serif text-[13px] md:text-[17px] leading-relaxed text-charcoal/75 mb-6 md:mb-10">
          Any questions before you apply &mdash; we&apos;ll reply as soon as we
          can.
        </p>

        <ContactForm />

        <p className="font-serif text-[15px] md:text-[17px] text-charcoal/75 mt-8 md:mt-10">
          Or email us at{" "}
          <a
            href={`mailto:${site.email}`}
            className="text-charcoal underline underline-offset-2 hover:text-forest"
          >
            {site.email}
          </a>
        </p>
      </div>
    </Section>
  );
}
