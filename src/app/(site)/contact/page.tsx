import type { Metadata } from "next";
import { PageHero } from "@/components/blocks/PageHero";
import { NewsletterSignup } from "@/components/blocks/NewsletterSignup";
import { Section } from "@/components/ui/Section";
import { SectionDivider } from "@/components/ui/SectionDivider";
import { ContactForm } from "@/components/ContactForm";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the Word & Song ministry.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        image="/images/banner.jpeg"
        mobileImage="/images/carousel/food.jpg"
        title="Contact"
        subtitle="We'd love to hear from you."
      />

      <Section width="default">
        <div className="grid gap-12 md:grid-cols-[1fr_280px]">
          <div>
            <SectionDivider text="Send a Message" />
            <ContactForm />
          </div>
          <aside className="content-start space-y-10">
            <div>
              <p className="font-sans text-[11px] tracking-[0.25em] uppercase text-charcoal/50 mb-2">
                Email
              </p>
              <a
                href={`mailto:${site.email}`}
                className="font-serif text-[19px] text-charcoal hover:text-forest transition-colors break-all"
              >
                {site.email}
              </a>
            </div>
            {(site.social.youtube || site.social.facebook) && (
              <div>
                <p className="font-sans text-[11px] tracking-[0.25em] uppercase text-charcoal/50 mb-3">
                  Follow
                </p>
                <div className="flex flex-col gap-2">
                  {site.social.youtube && (
                    <a
                      href={site.social.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-serif text-[17px] text-charcoal/80 hover:text-forest transition-colors"
                    >
                      YouTube
                    </a>
                  )}
                  {site.social.facebook && (
                    <a
                      href={site.social.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-serif text-[17px] text-charcoal/80 hover:text-forest transition-colors"
                    >
                      Facebook
                    </a>
                  )}
                </div>
              </div>
            )}
            <div>
              <p className="font-sans text-[11px] tracking-[0.25em] uppercase text-charcoal/50 mb-3">
                Newsletter
              </p>
              <NewsletterSignup compact source="contact" />
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
