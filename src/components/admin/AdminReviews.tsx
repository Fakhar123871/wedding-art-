"use client";

import { useMemo, useState } from "react";
import { Check, EyeOff, MessageSquare, Search, Star, Trash2 } from "lucide-react";
import type { AdminReview } from "@/data/admin";
import { adminReviews } from "@/data/admin";
import { getTemplate } from "@/data/templates";
import { formatDate } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { AdminPageHeader, AdminStatCard, AdminEmpty } from "@/components/admin/AdminUI";
import { TemplateArt } from "@/components/invitation/TemplateCard";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

export function AdminReviews() {
  const { toast } = useStore();
  const [reviews, setReviews] = useState<AdminReview[]>(() => adminReviews);
  const [filter, setFilter] = useState<"all" | AdminReview["status"]>("all");
  const [query, setQuery] = useState("");
  const [replyTo, setReplyTo] = useState<AdminReview | null>(null);
  const [reply, setReply] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminReview | null>(null);
  const [replied, setReplied] = useState<string[]>([]);

  const filtered = useMemo(
    () =>
      reviews
        .filter((review) => (filter === "all" ? true : review.status === filter))
        .filter((review) => {
          if (!query.trim()) return true;
          const search = query.toLowerCase();
          return (
            review.customer.toLowerCase().includes(search) ||
            review.template.toLowerCase().includes(search) ||
            review.body.toLowerCase().includes(search)
          );
        }),
    [reviews, filter, query],
  );

  const average = reviews.reduce((sum, review) => sum + review.rating, 0) / (reviews.length || 1);
  const counts = {
    all: reviews.length,
    Published: reviews.filter((review) => review.status === "Published").length,
    Pending: reviews.filter((review) => review.status === "Pending").length,
    Hidden: reviews.filter((review) => review.status === "Hidden").length,
  };

  const updateStatus = (review: AdminReview, status: AdminReview["status"]) => {
    setReviews((current) => current.map((item) => (item.id === review.id ? { ...item, status } : item)));
    toast(
      status === "Published" ? "Review published" : "Review hidden",
      `${review.customer} · ${review.template}`,
      "info",
    );
  };

  return (
    <div className="mx-auto max-w-[1440px]">
      <AdminPageHeader
        eyebrow="Community"
        title="Reviews"
        description="Kind words from the couples and hosts who have used the studio. Approve, hide or reply to reviews before they appear on the storefront."
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <AdminStatCard label="Average rating" value={average.toFixed(1)} note="Across all reviews" icon={<Star className="h-4 w-4" />} />
        <AdminStatCard label="Published" value={counts.Published} note="Live on the gallery" icon={<Check className="h-4 w-4" />} />
        <AdminStatCard label="Awaiting approval" value={counts.Pending} note="Needs a studio eye" icon={<MessageSquare className="h-4 w-4" />} tone="gold" />
        <AdminStatCard label="Hidden" value={counts.Hidden} note="Moderated" icon={<EyeOff className="h-4 w-4" />} />
      </div>

      <div className="mt-4 flex flex-col gap-3 border border-ink/10 bg-ivory p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex gap-1 overflow-x-auto">
          {(["all", "Published", "Pending", "Hidden"] as const).map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={buttonClasses({
                variant: filter === item ? "primary" : "ghost",
                size: "sm",
                className: filter === item ? "" : "text-stone",
              })}
            >
              {item === "all" ? "All reviews" : item}
              <span className="text-[0.5rem] opacity-60">{counts[item]}</span>
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mist" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search reviews…"
            className="h-9 w-full border border-ink/12 bg-white/50 pl-9 pr-3 text-[0.66rem] font-light text-ink placeholder:text-mist focus:border-gold focus:outline-none"
          />
        </div>
      </div>

      {filtered.length ? (
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {filtered.map((review) => {
            const template = getTemplate(review.templateId);
            return (
              <article key={review.id} className="border border-ink/10 bg-ivory p-5">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream font-sans text-[0.55rem] tracking-wide text-gold-deep">
                    {review.initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[0.72rem] text-ink">{review.customer}</p>
                      <Badge variant={review.status === "Published" ? "success" : review.status === "Pending" ? "outline" : "muted"}>
                        {review.status}
                      </Badge>
                      {replied.includes(review.id) && <Badge variant="sage">Replied</Badge>}
                    </div>
                    <p className="mt-0.5 text-[0.55rem] font-light text-mist">
                      {review.template} · {formatDate(review.date)}
                    </p>
                  </div>
                  {template && (
                    <div className="w-8 shrink-0 overflow-hidden border border-ink/10">
                      <TemplateArt template={template} />
                    </div>
                  )}
                </div>
                <div className="mt-3 flex items-center gap-1 text-gold">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className={`h-2.5 w-2.5 ${index < review.rating ? "fill-current" : "opacity-25"}`} />
                  ))}
                </div>
                <h3 className="mt-2 font-serif text-[1.1rem] text-ink">{review.title}</h3>
                <p className="mt-1 text-[0.72rem] font-light leading-[1.8] text-stone">{review.body}</p>
                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-ink/10 pt-3">
                  {review.status !== "Published" && (
                    <button
                      onClick={() => updateStatus(review, "Published")}
                      className="flex items-center gap-1.5 border border-[#7f9279]/40 bg-[#7f9279]/10 px-2.5 py-1.5 text-[0.52rem] uppercase tracking-[0.08em] text-[#455f48] hover:bg-[#7f9279]/20"
                    >
                      <Check className="h-2.5 w-2.5" /> Approve
                    </button>
                  )}
                  {review.status !== "Hidden" && (
                    <button
                      onClick={() => updateStatus(review, "Hidden")}
                      className="flex items-center gap-1.5 border border-ink/15 px-2.5 py-1.5 text-[0.52rem] uppercase tracking-[0.08em] text-stone hover:border-ink/30"
                    >
                      <EyeOff className="h-2.5 w-2.5" /> Hide
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setReplyTo(review);
                      setReply("");
                    }}
                    className="flex items-center gap-1.5 border border-ink/15 px-2.5 py-1.5 text-[0.52rem] uppercase tracking-[0.08em] text-stone hover:border-gold hover:text-gold-deep"
                  >
                    <MessageSquare className="h-2.5 w-2.5" /> Reply
                  </button>
                  <button
                    onClick={() => setDeleteTarget(review)}
                    aria-label={`Delete review from ${review.customer}`}
                    className="ml-auto flex h-6 w-7 items-center justify-center border border-ink/12 text-mist hover:border-[#9b3f33]/50 hover:text-[#9b3f33]"
                  >
                    <Trash2 className="h-2.5 w-2.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-4">
          <AdminEmpty
            title="No reviews match."
            description="Try a different status or search."
            action={
              <button
                onClick={() => {
                  setFilter("all");
                  setQuery("");
                }}
                className={buttonClasses({ variant: "outline", size: "md" })}
              >
                Clear filters
              </button>
            }
          />
        </div>
      )}

      <Modal
        open={Boolean(replyTo)}
        onClose={() => setReplyTo(null)}
        eyebrow="Studio reply"
        title={`Reply to ${replyTo?.customer ?? "review"}`}
        description="Your reply is simulated and would appear beneath the review on the storefront."
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setReplyTo(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!replyTo) return;
                if (!reply.trim()) {
                  toast("Write a reply first", "A few warm words go a long way.", "error");
                  return;
                }
                setReplied((current) => [...current, replyTo.id]);
                setReplyTo(null);
                toast("Reply sent", "The studio reply has been saved.");
              }}
            >
              Send reply
            </Button>
          </div>
        }
      >
        {replyTo && (
          <div className="p-6 sm:p-8">
            <div className="border border-ink/10 bg-cream/30 p-3">
              <p className="text-[0.55rem] uppercase tracking-[0.12em] text-mist">{replyTo.template}</p>
              <p className="mt-1 font-serif text-base">{replyTo.title}</p>
              <p className="mt-1 text-[0.68rem] font-light leading-relaxed text-stone">{replyTo.body}</p>
            </div>
            <textarea
              value={reply}
              onChange={(event) => setReply(event.target.value)}
              rows={4}
              placeholder="Thank you for these beautiful words…"
              className="input-lux mt-4 resize-y"
            />
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        eyebrow="Delete review"
        title="Remove this review?"
        description="It will be permanently deleted from this local demo."
        size="sm"
        footer={
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setDeleteTarget(null)}>
              Keep review
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              onClick={() => {
                if (!deleteTarget) return;
                setReviews((current) => current.filter((review) => review.id !== deleteTarget.id));
                toast("Review deleted", `${deleteTarget.customer}'s review was removed.`, "info");
                setDeleteTarget(null);
              }}
            >
              Delete review
            </Button>
          </div>
        }
      >
        <div className="p-6 text-center">
          <p className="text-sm font-light text-stone">This cannot be undone.</p>
        </div>
      </Modal>
    </div>
  );
}
