import { LocalLink as Link } from "@/components/ui/LocalLink";
import { getContent } from "@/lib/data";
import { langFrom, type LangProps } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { LegalPage, LegalSection, LegalList } from "@/components/sections/Legal";

export const revalidate = 60;

export const generateMetadata = pageMetadata("privacy");

export default async function PrivacyPage({ params }: LangProps) {
  const lang = await langFrom(params);
  const { company } = await getContent(lang);

  return (
    <LegalPage title="Privacy Policy" updated="25 DECEMBER 2026" review>
      <LegalSection heading="Who we are">
        <p>
          {company.name} is a software studio based in {company.location}. This policy covers this website and the
          enquiry channels on it. If you have a question about any of it, email{" "}
          <Link href={`mailto:${company.email}`} className="text-accent hover:text-accent-bright">
            {company.email}
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection heading="What we collect">
        <p>This is everything the site collects:</p>
        <LegalList
          items={[
            <>
              <span className="text-foreground">Contact form and cost estimator.</span> Your name, email address and the message you
              write — and, for the estimator, the options you picked and the price range it showed. We use these to
              reply to your enquiry.
            </>,
            <>
              <span className="text-foreground">AI chat assistant.</span> The messages you type into the chat widget.
              If you choose to share contact details in the conversation, the assistant saves them as an enquiry —
              typically your name, email address and, if you mention them, your company and the service you are
              interested in. To learn what visitors want to know, we also keep the latest question you send in each
              exchange, with any email address or phone number removed, plus whether the assistant showed you a page
              or saved an enquiry. It is not linked to you in any way (no name, IP address or identifier) and is
              deleted after 13 months. The assistant&apos;s replies are not stored.
            </>,
            <>
              <span className="text-foreground">Newsletter.</span> If you sign up, your email address, when you signed
              up and where on the site (footer or a blog post). We use it only to send the newsletter, and remove it
              whenever you ask.
            </>,
            <>
              <span className="text-foreground">App launch alerts.</span> If you ask to be told when one of our apps
              launches, your email address, which app and when you asked. We use it only to email you about that app&apos;s
              launch, and remove it whenever you ask.
            </>,
            <>
              <span className="text-foreground">Testimonials.</span> If we invite you to review our work, the text,
              name, role, company and rating you send through that private link. Nothing is published until we have
              read it, and we remove it whenever you ask.
            </>,
            <>
              <span className="text-foreground">Booking a call.</span> If you book a consultation, the scheduling form
              on our booking page is run by our scheduling provider, and what you enter there (such as your name, email
              and chosen time) goes to them and to us so we can meet you.
            </>,
            <>
              <span className="text-foreground">Visit statistics.</span> When you view a page we record which page it
              was, the website that sent you here (just its name, such as google.com), the campaign label if the link
              you followed carried one (such as fb-launch — it names our post or ad, not you), your country as reported
              by our hosting provider, and whether you are on a phone, tablet or computer. We do not store your IP address,
              browser details or any identifier, and we set no cookies, so these figures cannot be tied to you or
              followed from one visit to the next. If your browser sends a Do Not Track or Global Privacy Control signal,
              nothing is recorded. Visit statistics are deleted after 13 months.
            </>,
            <>
              <span className="text-foreground">Server logs.</span> Our hosting provider keeps standard technical logs
              (such as IP address, timestamp and requested page) for security and reliability. We do not use these to
              build a profile of you. To stop abuse, the site also holds your IP address in memory for a few minutes to limit
              how often the contact form, chat, newsletter and app-alert signups and visit counter can be used. It is never written to disk or a database.
            </>,
          ]}
        />
      </LegalSection>

      <LegalSection heading="What we do not do">
        <LegalList
          items={[
            "We do not use cookies for analytics or advertising, and we run no third-party trackers. Our visit statistics are our own and identify no one. (The booking form on our booking page is the one exception to \"our own\": it is run by our scheduling provider, as described below.)",
            "We do not sell, rent or trade your information.",
            "We do not send marketing email to addresses collected here unless you have asked us to.",
          ]}
        />
      </LegalSection>

      <LegalSection heading="Storage in your browser">
        <p>
          The chat widget keeps your conversation in your own browser&apos;s local storage so it is still there if you
          navigate between pages. It never leaves your device except as the messages you send us. Clearing your browser
          data removes it.
        </p>
      </LegalSection>

      <LegalSection heading="Who else processes your data">
        <p>We use a small number of service providers to run the site. They process data on our behalf:</p>
        <LegalList
          items={[
            <>
              <span className="text-foreground">Supabase</span> — hosts the database where enquiries, newsletter
              and app-alert signups and visit statistics are stored.
            </>,
            <>
              <span className="text-foreground">Resend</span> — delivers the email that tells our team about a new
              enquiry, and the automatic confirmation sent to you when you use the contact form.
            </>,
            <>
              <span className="text-foreground">Our scheduling provider</span> (such as Cal.com or Calendly) — runs the
              booking form on our booking page and stores the bookings made there. It applies its own privacy policy,
              and may set its own cookies inside that form.
            </>,
            <>
              <span className="text-foreground">Anthropic</span> — processes the messages you send to the chat
              assistant in order to generate its replies.
            </>,
            <>
              <span className="text-foreground">Our hosting provider</span> — serves the site and keeps the technical
              logs described above.
            </>,
          ]}
        />
      </LegalSection>

      <LegalSection heading="How long we keep it">
        <p>
          We keep enquiries for as long as we need them to answer you and to maintain a record of our dealings with
          clients and prospective clients. If you ask us to delete yours, we will.
        </p>
      </LegalSection>

      <LegalSection heading="Your rights">
        <p>
          You can ask us what we hold about you, ask us to correct it, or ask us to delete it. Email{" "}
          <Link href={`mailto:${company.email}`} className="text-accent hover:text-accent-bright">
            {company.email}
          </Link>{" "}
          and we will respond. Depending on where you live, you may have further rights under local data protection
          law.
        </p>
      </LegalSection>

      <LegalSection heading="Changes">
        <p>
          If we change how we handle your information, we will update this page and the date at the top of it.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
