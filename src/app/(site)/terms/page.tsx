import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms that govern use of the InvitationArts demonstration website.",
};

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms & Conditions"
      updated="7 December 2026"
      intro="These terms describe how the InvitationArts studio website may be used. This is a frontend demonstration; no real orders, payments or downloads are processed on a server."
      sections={[
        {
          id: "agreement",
          title: "1. Agreement to these terms",
          body: (
            <>
              <p>
                By browsing this website, opening an invitation preview or using the studio editor, you
                agree to these terms. If you do not agree, please do not use the site. The site is a
                portfolio and interaction demonstration created for InvitationArts.
              </p>
              <p>
                References to “we”, “us” and “the studio” mean InvitationArts. References to “you” mean
                the visitor or demo account holder.
              </p>
            </>
          ),
        },
        {
          id: "accounts",
          title: "2. Demo accounts & local data",
          body: (
            <>
              <p>
                Accounts in this demonstration are simulated in your browser. No credentials are sent to
                a server, and no authentication database exists. Any name, email, draft, order,
                preference or uploaded file you add is stored in your browser’s local storage.
              </p>
              <ul>
                <li>Do not enter real passwords, payment details or sensitive personal information.</li>
                <li>Clearing browser storage or using the demo reset will remove your local changes.</li>
                <li>You are responsible for the files you choose to upload to the browser.</li>
              </ul>
            </>
          ),
        },
        {
          id: "designs",
          title: "3. Designs and personal licence",
          body: (
            <>
              <p>
                All invitation designs, illustrations, ornament, typography arrangements and motion
                concepts on the site belong to InvitationArts. Browsing and previewing is permitted for
                personal evaluation.
              </p>
              <p>
                A purchase in the full product would grant a personal, non-exclusive, non-transferable
                licence to use one invitation design for one event. You may not resell, redistribute or
                represent the design as your own, or use it as a template for commercial stationery.
              </p>
            </>
          ),
        },
        {
          id: "preview",
          title: "4. Free preview & purchase",
          body: (
            <>
              <p>
                Invitations may be customised and previewed at no cost. Downloads and watermark-free
                sharing are locked until purchase. The price shown on a design is a one-time price for
                that invitation in this demonstration.
              </p>
              <p>
                Checkout is a frontend simulation. No real payment gateway is connected, no card is
                charged and no receipt is issued by a payment processor. Orders shown in My Invitations
                exist only in your browser.
              </p>
            </>
          ),
        },
        {
          id: "delivery",
          title: "5. Digital delivery & downloads",
          body: (
            <>
              <p>
                In the full product, a successful purchase unlocks the final invitation, a personal
                sharing link and the ability to reopen and edit the design. In this demo, downloads are
                generated locally as HTML files and sharing links are mock URLs.
              </p>
              <ul>
                <li>Downloads remain visibly locked for unpaid drafts.</li>
                <li>No server-side exports or emails are produced.</li>
                <li>Demo data may disappear if browser storage is cleared.</li>
              </ul>
            </>
          ),
        },
        {
          id: "sharing",
          title: "6. Sharing with guests",
          body: (
            <>
              <p>
                You are responsible for the content you add to an invitation and for sharing it only
                with intended guests. Do not use the site to create content that is unlawful, defamatory,
                harassing or infringing.
              </p>
              <p>
                Invitation links in this demonstration are non-functional placeholders. They do not
                publish an invitation to the internet.
              </p>
            </>
          ),
        },
        {
          id: "intellectual-property",
          title: "7. Intellectual property",
          body: (
            <>
              <p>
                The InvitationArts name, wordmark, design system, interface and original artwork are
                protected by copyright and other rights. You may not copy, scrape, clone or republish
                the site or its assets without written permission.
              </p>
              <p>
                Uploaded images and audio remain yours. By uploading them you confirm you have the right
                to use them in your invitation.
              </p>
            </>
          ),
        },
        {
          id: "acceptable-use",
          title: "8. Acceptable use",
          body: (
            <>
              <p>You agree not to:</p>
              <ul>
                <li>Attempt to interfere with the security or operation of the site.</li>
                <li>Use automated tools to extract designs or content at scale.</li>
                <li>Upload malware, unlawful material or another person’s private information.</li>
                <li>Misrepresent a demonstration order as a real purchase.</li>
              </ul>
            </>
          ),
        },
        {
          id: "third-party",
          title: "9. Third-party assets and services",
          body: (
            <>
              <p>
                The site uses locally bundled open-source typefaces and generated audio for
                demonstration purposes. External social links open third-party websites governed by their
                own terms. We are not responsible for those sites.
              </p>
            </>
          ),
        },
        {
          id: "disclaimer",
          title: "10. Disclaimer",
          body: (
            <>
              <p>
                This site is provided “as is” for demonstration and portfolio purposes. We make no
                warranty that it will be uninterrupted, error-free or fit for a particular purpose. The
                editorial copy, pricing and policies are illustrative.
              </p>
            </>
          ),
        },
        {
          id: "accessibility",
          title: "11. Accessibility",
          body: (
            <>
              <p>
                We want the studio to be a beautiful and usable place for everyone. The interface is
                built with semantic structure, keyboard navigation, visible focus states, labelled
                controls and respect for reduced-motion preferences.
              </p>
              <p>
                If you encounter an accessibility barrier, please contact the studio so we can improve
                it. We aim to respond within one business day.
              </p>
            </>
          ),
        },
        {
          id: "changes",
          title: "12. Changes to these terms",
          body: (
            <>
              <p>
                We may update these terms as the demonstration evolves. The “last updated” date above
                reflects the current version. Continued use of the site after changes means you accept
                the revised terms.
              </p>
            </>
          ),
        },
        {
          id: "contact",
          title: "13. Contact",
          body: (
            <>
              <p>
                Questions about these terms can be sent to{" "}
                <a href="mailto:hello@invitationarts.com" className="text-gold-deep underline underline-offset-4">
                  hello@invitationarts.com
                </a>{" "}
                or through the contact page.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}

