import type { Metadata } from "next";
import { getTestimonialInviteLabel } from "@nesturelabs/db";
import { TestimonialForm } from "./TestimonialForm";

// Private, per-client links: never cached, never indexed.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Share your experience", robots: { index: false, follow: false } };

export default async function TestimonialInvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const label = await getTestimonialInviteLabel(token).catch(() => null);

  return (
    <main className="mx-auto max-w-[640px] px-5 pb-24 pt-32 sm:px-10 sm:pt-40">
      {label ? (
        <>
          <h1 className="font-heading text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] lg:text-[40px]">
            Thanks for working with us
          </h1>
          <p className="mt-4 text-[16px] leading-[1.7] text-muted">
            A few words about the project help others decide whether we are the right fit. We read every one before it goes
            on the site, and you can ask us to change or remove it at any time.
          </p>
          <TestimonialForm token={token} />
        </>
      ) : (
        <>
          <h1 className="font-heading text-[30px] font-semibold leading-[1.1] tracking-[-0.03em]">This link isn&apos;t active</h1>
          <p className="mt-4 text-[16px] leading-[1.7] text-muted">
            It has expired or was already used. If you&apos;d still like to leave a testimonial, reply to the email we sent
            and we&apos;ll send a fresh link.
          </p>
        </>
      )}
    </main>
  );
}
