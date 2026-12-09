import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "How InvitationArts approaches refunds for digital invitations.",
};

export default function RefundPolicyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Refund Policy"
      updated="7 December 2026"
      intro="Digital invitations are delivered instantly and cannot be returned. We ask you to preview and customise freely before purchasing — and we will always help if something is not right."
      sections={[
        {
          id: "principle",
          title: "1. Try before you buy",
          body: (
            <>
              <p>
                Every design can be opened, customised, previewed with music and saved as a draft
                before purchase. This is deliberate: we want you to be certain before spending anything.
                Please use the free preview fully.
              </p>
            </>
          ),
        },
        {
          id: "digital",
          title: "2. Digital goods",
          body: (
            <>
              <p>
                Because the invitation is a digital product made available immediately after purchase,
                purchases are generally non-refundable once the final files have been unlocked. This is
                consistent with standard practice for digital downloads.
              </p>
            </>
          ),
        },
        {
          id: "faults",
          title: "3. If something is wrong",
          body: (
            <>
              <p>We will always make things right if:</p>
              <ul>
                <li>You were charged twice for the same invitation.</li>
                <li>The final files are corrupted, unreadable or materially different from the preview.</li>
                <li>A technical fault prevented your download and we cannot resolve it.</li>
              </ul>
              <p>Contact the studio within 48 hours of purchase with your order reference.</p>
            </>
          ),
        },
        {
          id: "change-of-mind",
          title: "4. Change of mind",
          body: (
            <>
              <p>
                If you have purchased but not yet downloaded or shared the invitation, contact us within
                24 hours. We will consider a goodwill cancellation at our discretion. Once the final
                files have been downloaded or the personal link has been shared, a refund is not
                normally possible.
              </p>
            </>
          ),
        },
        {
          id: "custom",
          title: "5. Custom commissions",
          body: (
            <>
              <p>
                Bespoke commissions involve reserved studio time and original artwork. Deposits are
                non-refundable once concept work has begun. The remaining balance is payable at final
                approval, before delivery.
              </p>
            </>
          ),
        },
        {
          id: "chargebacks",
          title: "6. Chargebacks",
          body: (
            <>
              <p>
                Please contact us before initiating a chargeback so we have the chance to help. This
                demonstration does not process real payments, so no chargeback mechanism exists here.
              </p>
            </>
          ),
        },
        {
          id: "how",
          title: "7. How to request help",
          body: (
            <>
              <p>
                Email{" "}
                <a href="mailto:hello@invitationarts.com" className="text-gold-deep underline underline-offset-4">
                  hello@invitationarts.com
                </a>{" "}
                with your order reference, the email used at checkout and a short description of the
                issue. We reply within one business day.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
