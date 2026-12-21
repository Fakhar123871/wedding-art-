import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How the InvitationArts demonstration handles your data — entirely in your browser.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      updated="7 December 2026"
      intro="The short version: this demonstration does not send your information anywhere. Everything you enter stays in your browser’s local storage."
      sections={[
        {
          id: "overview",
          title: "1. Overview",
          body: (
            <>
              <p>
                InvitationArts respects your privacy. This page explains what happens to information in
                this frontend demonstration. There is no backend, database, authentication server or
                payment processor connected to the site.
              </p>
            </>
          ),
        },
        {
          id: "information",
          title: "2. Information you enter",
          body: (
            <>
              <p>When you use the demo, you may add:</p>
              <ul>
                <li>Your name, email address and phone number on the profile page.</li>
                <li>Invitation wording, event details and design customisations.</li>
                <li>Uploaded images and audio files, read locally by your browser.</li>
                <li>Mock orders, purchases, coupons and preferences.</li>
              </ul>
              <p>
                All of this information is stored locally using the browser’s local storage. It is not
                transmitted to InvitationArts or any third party.
              </p>
            </>
          ),
        },
        {
          id: "storage",
          title: "3. Local storage & cookies",
          body: (
            <>
              <p>
                The site uses local storage to remember your demo account, drafts, purchases, orders and
                settings between visits. It does not set advertising cookies or use third-party analytics.
              </p>
              <p>
                You can clear this data at any time through your browser settings or the demo reset
                control on the profile page. Clearing it will remove your drafts and demo purchases.
              </p>
            </>
          ),
        },
        {
          id: "uploads",
          title: "4. Uploaded files",
          body: (
            <>
              <p>
                Images and audio you upload in the editor or admin media library are read by your browser
                and kept in memory or local storage for the session. They remain on your device. Do not
                upload sensitive or confidential files.
              </p>
            </>
          ),
        },
        {
          id: "third-parties",
          title: "5. Third-party content",
          body: (
            <>
              <p>
                Fonts are bundled with the application rather than fetched from a third-party font
                service. Social links open external platforms when clicked, which are governed by their
                own privacy policies.
              </p>
            </>
          ),
        },
        {
          id: "rights",
          title: "6. Your choices",
          body: (
            <>
              <p>Because data stays on your device, you are in direct control of it:</p>
              <ul>
                <li>Update or remove profile information at any time.</li>
                <li>Delete drafts from My Invitations.</li>
                <li>Reset the entire demonstration from Profile → Demo controls.</li>
                <li>Clear browser storage to remove everything immediately.</li>
              </ul>
            </>
          ),
        },
        {
          id: "children",
          title: "7. Children",
          body: (
            <>
              <p>
                The site is intended for people planning celebrations. It is not directed at children
                under 13 and we do not knowingly collect information from them.
              </p>
            </>
          ),
        },
        {
          id: "changes",
          title: "8. Changes",
          body: (
            <>
              <p>
                If this demonstration later connects to real services, this policy will be updated to
                explain what is collected, why and for how long.
              </p>
            </>
          ),
        },
        {
          id: "contact",
          title: "9. Contact",
          body: (
            <>
              <p>
                Privacy questions can be sent to{" "}
                <a href="mailto:hello@invitationarts.com" className="text-gold-deep underline underline-offset-4">
                  hello@invitationarts.com
                </a>
                .
              </p>
            </>
          ),
        },
      ]}
    />
  );
}

