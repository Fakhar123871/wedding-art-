"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Check,
  Download,
  Eye,
  Link2,
  Lock,
  Pencil,
  Share2,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { Draft, Purchase, Template } from "@/types";
import { copyToClipboard, downloadInvitation, formatCurrency, formatDate } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { TemplateArt } from "@/components/invitation/TemplateCard";
import { InvitationCanvas } from "@/components/invitation/InvitationCanvas";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

export type InvitationEntry = {
  template: Template;
  draft?: Draft;
  purchase?: Purchase;
};

export function EntryArt({ entry, className }: { entry: InvitationEntry; className?: string }) {
  if (entry.draft) {
    return (
      <div className={`relative aspect-[3/4] w-full overflow-hidden ${className ?? ""}`}>
        <InvitationCanvas
          canvas={entry.draft.canvas}
          variant={entry.draft.canvas.variant ?? entry.template.theme.variant}
          className="h-full"
        />
      </div>
    );
  }
  return <TemplateArt template={entry.template} className={className} />;
}

export function DashboardInvitationCard({ entry }: { entry: InvitationEntry }) {
  const { template, draft, purchase } = entry;
  const { toast, deleteDraft } = useStore();
  const [lockedOpen, setLockedOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const purchased = Boolean(purchase);
  const editHref = `/editor/${template.id}${draft ? `?draft=${draft.id}` : ""}`;
  const previewHref = `/invitation/${template.id}`;
  const purchaseHref = `/checkout?template=${template.id}${draft ? `&draft=${draft.id}` : ""}`;

  const download = () => {
    if (!purchased) {
      setLockedOpen(true);
      return;
    }
    downloadInvitation(template);
    toast("Download started", "Your unlocked invitation is on its way.");
  };

  const share = async () => {
    const link = `${window.location.origin}/invitation/${template.id}`;
    try {
      await copyToClipboard(link);
      setCopied(true);
      toast("Sharing link copied", "Send it to guests with your personal note.");
    } catch {
      toast("Your sharing link", link, "info");
    }
  };

  return (
    <>
      <article className="group flex flex-col border border-ink/10 bg-ivory transition-all duration-500 hover:border-gold/40 hover:shadow-[0_20px_50px_-30px_rgba(36,33,28,0.4)]">
        <div className="relative overflow-hidden">
          <Link href={previewHref} aria-label={`Preview ${template.title}`}>
            <div className="transition-transform duration-700 group-hover:scale-[1.02]">
              <EntryArt entry={entry} />
            </div>
          </Link>
          <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
            {purchased ? (
              <Badge variant="success">
                <Check className="h-2.5 w-2.5" /> Purchased
              </Badge>
            ) : (
              <Badge variant="gold">
                <Lock className="h-2.5 w-2.5" /> Draft · Locked
              </Badge>
            )}
            {template.premium && <Badge variant="ink">Premium</Badge>}
          </div>
          {draft && (
            <button
              onClick={() => setDeleteOpen(true)}
              aria-label="Delete draft"
              className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center border border-white/30 bg-black/25 text-ivory/80 opacity-0 backdrop-blur transition hover:bg-[#71201f] hover:text-white group-hover:opacity-100"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          )}
        </div>

        <div className="flex flex-1 flex-col p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[0.52rem] uppercase tracking-[0.16em] text-gold">{template.category}</p>
              <h3 className="mt-1 truncate font-serif text-[1.2rem] leading-tight text-ink">{template.title}</h3>
            </div>
            <span className="shrink-0 font-serif text-base text-ink">{formatCurrency(template.price)}</span>
          </div>

          <p className="mt-1 text-[0.68rem] font-light text-stone">
            {template.content.bride} & {template.content.groom}
          </p>
          <p className="mt-3 flex items-center justify-between gap-2 border-t border-ink/10 pt-2.5 text-[0.58rem] font-light text-mist">
            <span>
              {purchased
                ? `Purchased ${purchase ? formatDate(purchase.purchasedAt) : ""}`
                : draft
                  ? `Edited ${formatDate(draft.updatedAt)}`
                  : template.content.date}
            </span>
            <span className={purchased ? "text-[#4e6556]" : "text-gold-deep"}>
              {purchased ? "Unlocked" : "Preview only"}
            </span>
          </p>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link
              href={previewHref}
              className="flex h-8 items-center justify-center gap-1.5 border border-ink/15 text-[0.55rem] uppercase tracking-[0.12em] text-stone transition hover:border-ink hover:text-ink"
            >
              <Eye className="h-3 w-3" /> Preview
            </Link>
            <Link
              href={editHref}
              className="flex h-8 items-center justify-center gap-1.5 bg-ink text-[0.55rem] uppercase tracking-[0.12em] text-ivory transition hover:bg-gold-deep"
            >
              <Pencil className="h-3 w-3" /> Edit
            </Link>
            {purchased ? (
              <>
                <button
                  onClick={download}
                  className="flex h-8 items-center justify-center gap-1.5 border border-[#7f9279]/40 bg-[#7f9279]/10 text-[0.55rem] uppercase tracking-[0.12em] text-[#455f48] transition hover:bg-[#7f9279]/20"
                >
                  <Download className="h-3 w-3" /> Download
                </button>
                <button
                  onClick={() => setShareOpen(true)}
                  className="flex h-8 items-center justify-center gap-1.5 border border-ink/15 text-[0.55rem] uppercase tracking-[0.12em] text-stone transition hover:border-ink hover:text-ink"
                >
                  <Share2 className="h-3 w-3" /> Share
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={download}
                  className="flex h-8 items-center justify-center gap-1.5 border border-ink/12 bg-cream/40 text-[0.55rem] uppercase tracking-[0.12em] text-mist transition hover:border-gold hover:text-gold-deep"
                >
                  <Lock className="h-3 w-3" /> Locked
                </button>
                <Link
                  href={purchaseHref}
                  className="flex h-8 items-center justify-center gap-1.5 border border-gold/40 bg-gold/[0.07] text-[0.55rem] uppercase tracking-[0.12em] text-gold-deep transition hover:bg-gold hover:text-white"
                >
                  <ShoppingBag className="h-3 w-3" /> Purchase
                </Link>
              </>
            )}
          </div>
        </div>
      </article>

      <Modal
        open={lockedOpen}
        onClose={() => setLockedOpen(false)}
        size="sm"
        dark
        footer={
          <div className="flex flex-col gap-2">
            <Link href={purchaseHref} className={buttonClasses({ variant: "light", size: "md", className: "w-full" })}>
              Purchase for {formatCurrency(template.price)}
            </Link>
            <button
              onClick={() => setLockedOpen(false)}
              className="text-[0.6rem] uppercase tracking-[0.16em] text-ivory/40 transition hover:text-ivory"
            >
              Keep editing
            </button>
          </div>
        }
      >
        <div className="px-6 py-8 text-center sm:px-8">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/30 bg-gold/5">
            <Lock className="h-6 w-6 text-gold-light" strokeWidth={1.2} />
          </span>
          <p className="eyebrow mt-6 text-gold-light">Downloads are locked</p>
          <h2 className="mt-3 font-serif text-2xl text-ivory">Purchase this invitation to unlock downloads.</h2>
          <p className="mx-auto mt-3 max-w-xs text-[0.8rem] font-light leading-relaxed text-ivory/45">
            Your draft and customisations are safe. Unlock the watermark-free invitation, personal
            sharing link and high-resolution download for {formatCurrency(template.price)}.
          </p>
        </div>
      </Modal>

      <Modal
        open={shareOpen}
        onClose={() => {
          setShareOpen(false);
          setCopied(false);
        }}
        eyebrow="Share your invitation"
        title="Send a little beauty."
        description="Your personal invitation link is ready to share with guests."
        size="sm"
        footer={
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setShareOpen(false)}>
              Close
            </Button>
            <Button variant="primary" className="flex-1" onClick={share} icon={copied ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}>
              {copied ? "Copied" : "Copy link"}
            </Button>
          </div>
        }
      >
        <div className="p-6 sm:p-8">
          <div className="flex items-center gap-3 border border-ink/10 bg-cream/30 p-3">
            <div className="w-16 shrink-0 overflow-hidden">
              <EntryArt entry={entry} />
            </div>
            <div>
              <p className="text-[0.52rem] uppercase tracking-[0.14em] text-gold">{template.category}</p>
              <p className="mt-1 font-serif text-lg">{template.title}</p>
              <p className="text-[0.65rem] font-light text-stone">
                {template.content.bride} & {template.content.groom}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 border border-ink/10 bg-white/50 px-3 py-2.5">
            <span className="truncate text-[0.7rem] font-light text-stone">
              {typeof window !== "undefined" ? `${window.location.origin}/invitation/${template.id}` : ""}
            </span>
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-[0.62rem] font-light text-mist">
            <Sparkles className="h-3 w-3 text-gold" /> Purchased invitations share without a watermark.
          </p>
        </div>
      </Modal>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        eyebrow="Remove draft"
        title="Delete this draft?"
        description="Your customisations will be removed from this device. This cannot be undone."
        size="sm"
        footer={
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setDeleteOpen(false)}>
              Keep draft
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              onClick={() => {
                if (!draft) return;
                deleteDraft(draft.id);
                setDeleteOpen(false);
                toast("Draft removed", "The design itself remains in the gallery.", "info");
              }}
            >
              Delete draft
            </Button>
          </div>
        }
      >
        <div className="p-6 text-center sm:p-8">
          <div className="mx-auto w-24 overflow-hidden opacity-70">
            <EntryArt entry={entry} />
          </div>
          <p className="mt-4 text-sm font-light text-stone">
            {draft?.name ?? template.title}
          </p>
        </div>
      </Modal>
    </>
  );
}
