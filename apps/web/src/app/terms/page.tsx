import type { Metadata } from "next";
import Link from "next/link";
import { getSiteContent } from "@/lib/data";
import { LegalPage, LegalSection, LegalList } from "@/components/sections/Legal";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The terms that apply when you use the Nesture Labs website and its enquiry channels.",
  alternates: { canonical: "/terms" },
};

export default async function TermsPage() {
  const { company } = await getSiteContent();

  return (
    <LegalPage title="Terms of Use" updated="9 DECEMBER 2026" review>
      <LegalSection heading="About these terms">
        <p>
          These terms apply to your use of this website, operated by {company.name} of {company.location}. By using the
          site you accept them. If you do not, please do not use the site.
        </p>
      </LegalSection>

      <LegalSection heading="What this site is">
        <p>
          This is an informational site about our services. Nothing on it is a binding offer, a quote, or a contract.
          Work we take on is governed by a separate written agreement covering scope, price and timelines.
        </p>
      </LegalSection>

      <LegalSection heading="Using the site">
        <p>Please do not:</p>
        <LegalList
          items={[
            "attempt to gain unauthorised access to the site, its infrastructure or its data",
            "interfere with its normal operation, including by overloading or probing it",
            "scrape or bulk-harvest content from it, or use it to send automated or unsolicited messages",
            "use it for anything unlawful",
          ]}
        />
      </LegalSection>

      <LegalSection heading="The AI assistant">
        <p>
          The chat assistant on this site is automated. Its answers are generated and may be incomplete, out of date or
          wrong. Treat them as a starting point, not as professional, legal, financial or technical advice, and not as
          a commitment from us on price, scope or timelines. Anything that matters should be confirmed with us
          directly.
        </p>
        <p>
          Please do not enter confidential information, credentials, or anyone else&apos;s personal details into the
          chat. How we handle what you do send is described in our{" "}
          <Link href="/privacy" className="text-accent hover:text-accent-bright">
            Privacy Policy
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection heading="Our content">
        <p>
          The text, design, code, graphics and branding on this site belong to {company.name} unless stated otherwise.
          You may view and share it for your own reference, but you may not republish it or present it as your own
          without our written permission.
        </p>
      </LegalSection>

      <LegalSection heading="Links to other sites">
        <p>
          Where we link out, we do not control what is on the other end and are not responsible for it.
        </p>
      </LegalSection>

      <LegalSection heading="Availability and liability">
        <p>
          We work to keep the site accurate and available, but we provide it as is: we do not guarantee that it will be
          uninterrupted, error free, or that its content is complete or current. To the extent the law allows, we are
          not liable for loss arising from your reliance on the site or from your inability to use it.
        </p>
      </LegalSection>

      <LegalSection heading="Changes">
        <p>
          We may update these terms. The current version is always the one on this page, with its date shown at the
          top.
        </p>
      </LegalSection>

      <LegalSection heading="Contact">
        <p>
          Questions about these terms can go to{" "}
          <Link href={`mailto:${company.email}`} className="text-accent hover:text-accent-bright">
            {company.email}
          </Link>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
