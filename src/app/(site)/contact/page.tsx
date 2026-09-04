import type { Metadata } from "next";
import { PageHero } from "@/components/blocks/PageHero";
import { ContactSection } from "@/components/sections/ContactSection";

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
      <ContactSection />
    </>
  );
}
