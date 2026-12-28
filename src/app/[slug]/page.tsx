import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedInvitation } from "@/data/published-invitations";
import { invitationEvents, invitationNames, getSiteUrl } from "@/lib/invitation-meta";
import { InvitationFrame } from "@/components/invitation/InvitationFrame";

type Props = { params: Promise<{ slug: string }> };

export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = getPublishedInvitation(slug);
  if (!entry) notFound();

  // Pending links stay inactive: generic metadata only, never indexed, and no
  // couple names, events or other private data in the preview.
  if (entry.status !== "approved") {
    return {
      title: "Invitation pending approval",
      description: "This invitation link will be available once it has been approved.",
      robots: { index: false, follow: false },
    };
  }

  const siteUrl = getSiteUrl();
  const names = invitationNames(entry.data) || "You are invited";
  const events = invitationEvents(entry.data);
  const description = events || `${names} — digital wedding invitation`;
  const url = `${siteUrl}/${entry.slug}`;
  const image = `${siteUrl}/api/og/${entry.slug}`;

  return {
    title: names,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: names,
      description,
      url,
      siteName: "InvitationArts",
      type: "website",
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: `${names} — digital wedding invitation`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: names,
      description,
      images: [image],
    },
  };
}

function PendingInvitation() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-ivory px-6 py-16">
      <div className="w-full max-w-md rounded-2xl border border-gold/30 bg-paper px-8 py-10 text-center shadow-[0_18px_50px_-30px_rgba(29,44,37,0.45)]">
        <p className="text-[0.62rem] uppercase tracking-[0.34em] text-gold">InvitationArts</p>
        <h1 className="mt-4 font-serif text-3xl leading-tight text-ink">
          Invitation pending approval
        </h1>
        <p className="mt-4 text-sm font-light leading-relaxed text-ink/70">
          This link will go live once the invitation has been reviewed and approved by
          InvitationArts. Please check back shortly.
        </p>
        <div className="mx-auto mt-7 h-px w-16 bg-gold/40" />
        <p className="mt-6 text-[0.68rem] uppercase tracking-[0.2em] text-ink/45">
          Fine digital invitations
        </p>
      </div>
    </main>
  );
}

export default async function PublishedInvitationPage({ params }: Props) {
  const { slug } = await params;
  const entry = getPublishedInvitation(slug);
  if (!entry) notFound();
  if (entry.status !== "approved") return <PendingInvitation />;
  return <InvitationFrame slug={entry.slug} />;
}
