"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  Check,
  Download,
  Heart,
  PencilLine,
  Plus,
  ShoppingBag,
  Sparkles,
  Wallet,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { buildInvitationEntries } from "@/lib/collections";
import { formatCurrency, formatDate, downloadInvitation } from "@/lib/utils";
import { getTemplate } from "@/data/templates";
import { DashboardInvitationCard, EntryArt } from "@/components/dashboard/DashboardInvitationCard";
import { buttonClasses } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export function OverviewClient() {
  const { user, drafts, purchases, orders, toast } = useStore();
  const entries = buildInvitationEntries(drafts, purchases);
  const purchasedEntries = entries.filter((entry) => entry.purchase);
  const draftEntries = entries.filter((entry) => entry.draft && !entry.purchase);
  const totalSpent = purchases.reduce((sum, purchase) => sum + purchase.amount, 0);
  const latestDraft = draftEntries[0];

  const stats = [
    { label: "Total invitations", value: entries.length, note: "Drafts & purchases", icon: Heart },
    { label: "In progress", value: draftEntries.length, note: "Saved drafts", icon: PencilLine },
    { label: "Unlocked", value: purchasedEntries.length, note: "Ready to share", icon: BadgeCheck },
    { label: "Invested", value: formatCurrency(totalSpent), note: `${orders.length} orders`, icon: Wallet },
  ];

  const activity = [
    ...purchases.map((purchase) => ({
      id: purchase.id,
      date: purchase.purchasedAt,
      title: "Invitation unlocked",
      detail: `${getTemplate(purchase.templateId)?.title ?? "Design"} · ${formatCurrency(purchase.amount)}`,
      icon: BadgeCheck,
      tone: "green",
    })),
    ...drafts.map((draft) => ({
      id: draft.id,
      date: draft.updatedAt,
      title: "Draft updated",
      detail: draft.name,
      icon: PencilLine,
      tone: "gold",
    })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <div className="mx-auto max-w-[1220px] space-y-6">
      <section className="relative overflow-hidden border border-ink/10 bg-ivory p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-gold/12" />
        <div className="pointer-events-none absolute -right-10 -top-12 h-48 w-48 rounded-full border border-gold/10" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="eyebrow text-gold">Welcome back</p>
            <h2 className="mt-2 font-serif text-[2rem] leading-tight text-ink sm:text-[2.6rem]">
              {user?.name.split(" ")[0]}, your next
              <br />
              <span className="italic text-gold-deep">beautiful beginning.</span>
            </h2>
            <p className="mt-3 max-w-md text-[0.84rem] font-light leading-[1.8] text-stone">
              Everything you are working on, everything you have unlocked, in one quiet place. Your
              latest draft is waiting for the next detail.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link href="/gallery" className={buttonClasses({ variant: "primary", size: "md" })}>
                <Plus className="h-3.5 w-3.5" /> New invitation
              </Link>
              {latestDraft && (
                <Link
                  href={`/editor/${latestDraft.template.id}${latestDraft.draft ? `?draft=${latestDraft.draft.id}` : ""}`}
                  className={buttonClasses({ variant: "outline", size: "md" })}
                >
                  Continue latest draft <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>

          <div className="relative hidden w-[240px] shrink-0 sm:block">
            <div className="absolute -inset-2 rotate-2 border border-gold/20" />
            {latestDraft ? (
              <div className="relative overflow-hidden border border-ink/10">
                <EntryArt entry={latestDraft} />
              </div>
            ) : (
              <div className="relative flex aspect-[3/4] flex-col items-center justify-center border border-gold/25 bg-cream/50 p-6 text-center">
                <Sparkles className="h-6 w-6 text-gold" />
                <p className="mt-3 font-serif text-lg leading-tight">Your first design awaits.</p>
                <Link href="/gallery" className="mt-3 text-[0.55rem] uppercase tracking-[0.14em] text-gold-deep">
                  Browse designs
                </Link>
              </div>
            )}
            <div className="absolute -bottom-3 -left-3 border border-gold/30 bg-ivory px-2.5 py-1.5">
              <p className="text-[0.5rem] uppercase tracking-[0.14em] text-mist">Latest draft</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 border border-ink/10 bg-ivory lg:grid-cols-4">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className={`relative p-5 sm:p-6 ${index > 0 ? "border-l border-ink/10" : ""} ${index > 1 ? "max-lg:border-t" : ""}`}
          >
            <div className="flex items-start justify-between">
              <p className="text-[0.52rem] uppercase tracking-[0.16em] text-mist">{stat.label}</p>
              <stat.icon className="h-4 w-4 text-gold/60" strokeWidth={1.3} />
            </div>
            <p className="mt-3 font-serif text-[2rem] leading-none text-ink">{stat.value}</p>
            <p className="mt-2 text-[0.58rem] font-light text-mist">{stat.note}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <section>
          <div className="mb-4 flex items-end justify-between">
            <div>
              <p className="eyebrow text-gold">In progress</p>
              <h2 className="mt-1 font-serif text-[1.6rem] leading-tight text-ink">Continue where you left off.</h2>
            </div>
            <Link href="/dashboard/drafts" className="link-underline text-[0.58rem] uppercase tracking-[0.16em] text-gold-deep">
              All drafts <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {draftEntries.length ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {draftEntries.slice(0, 2).map((entry) => (
                <DashboardInvitationCard key={entry.draft?.id} entry={entry} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center border border-dashed border-ink/15 bg-ivory px-6 py-12 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/30 text-gold">
                <PencilLine className="h-4 w-4" />
              </span>
              <p className="mt-4 font-serif text-xl">No drafts just yet.</p>
              <p className="mt-1 max-w-xs text-[0.78rem] font-light leading-relaxed text-stone">
                Open any design, make it yours and save it here. Previewing and customising is always free.
              </p>
              <Link href="/gallery" className={buttonClasses({ variant: "outline", size: "md", className: "mt-5" })}>
                Find a design
              </Link>
            </div>
          )}

          <div className="mt-6 border border-ink/10 bg-ivory p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[0.55rem] uppercase tracking-[0.16em] text-gold">Recently unlocked</p>
                <p className="mt-1 font-serif text-xl">Your purchased invitations</p>
              </div>
              <Link href="/dashboard/purchased" className="link-underline text-[0.58rem] uppercase tracking-[0.16em] text-gold-deep">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {purchasedEntries.length ? (
              <div className="mt-4 divide-y divide-ink/10">
                {purchasedEntries.slice(0, 3).map((entry) => (
                  <div key={entry.template.id} className="flex items-center gap-3 py-3">
                    <div className="w-10 shrink-0 overflow-hidden border border-ink/10">
                      <EntryArt entry={entry} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-serif text-[0.95rem] text-ink">{entry.template.title}</p>
                      <p className="text-[0.58rem] font-light text-mist">
                        Purchased {entry.purchase ? formatDate(entry.purchase.purchasedAt) : ""} · {formatCurrency(entry.purchase?.amount ?? entry.template.price)}
                      </p>
                    </div>
                    <Link href={`/invitation/${entry.template.id}`} className="text-mist transition hover:text-gold-deep" aria-label={`View ${entry.template.title}`}>
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                    <button
                      onClick={() => {
                        downloadInvitation(entry.template);
                        toast("Download started", `${entry.template.title} is being prepared.`);
                      }}
                      aria-label={`Download ${entry.template.title}`}
                      className="flex h-7 w-7 items-center justify-center border border-ink/12 text-mist transition hover:border-gold hover:text-gold-deep"
                    >
                      <Download className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 border-t border-ink/10 pt-4 text-[0.75rem] font-light text-mist">
                Nothing unlocked yet — your first purchased invitation will live here.
              </p>
            )}
          </div>
        </section>

        <section className="space-y-6">
          <div className="border border-ink/10 bg-ivory p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="eyebrow text-gold">Studio notes</p>
                <h2 className="mt-1 font-serif text-xl">Recent activity</h2>
              </div>
              <CalendarDays className="h-4 w-4 text-gold/60" />
            </div>
            <div className="mt-4 space-y-0">
              {activity.length ? (
                activity.map((item, index) => (
                  <div key={item.id} className={`flex gap-3 py-3 ${index > 0 ? "border-t border-ink/10" : ""}`}>
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                        item.tone === "green" ? "border-[#7f9279]/40 bg-[#7f9279]/10 text-[#4e6556]" : "border-gold/30 bg-gold/[0.06] text-gold-deep"
                      }`}
                    >
                      <item.icon className="h-3 w-3" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[0.72rem] text-ink">{item.title}</p>
                      <p className="mt-0.5 truncate text-[0.62rem] font-light text-stone">{item.detail}</p>
                      <p className="mt-1 text-[0.5rem] uppercase tracking-[0.1em] text-mist">{formatDate(item.date)}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="py-8 text-center text-[0.75rem] font-light text-mist">Your activity will appear here.</p>
              )}
            </div>
          </div>

          <div className="relative overflow-hidden border border-gold/25 bg-[#182a21] p-5 text-ivory sm:p-6">
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full border border-gold/15" />
            <Sparkles className="h-4 w-4 text-gold-light" />
            <h2 className="mt-3 font-serif text-[1.35rem] leading-tight">A note from the studio</h2>
            <p className="mt-2 text-[0.72rem] font-light leading-relaxed text-ivory/45">
              Add a personal line to your invitation — the one detail guests always remember. Our
              editors are open whenever inspiration arrives.
            </p>
            <Link href="/how-it-works" className="mt-4 inline-flex items-center gap-1.5 text-[0.56rem] uppercase tracking-[0.14em] text-gold-light">
              Read our guide <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="border border-ink/10 bg-ivory p-5 sm:p-6">
            <p className="eyebrow text-gold">Quick links</p>
            <div className="mt-3 grid gap-2">
              {[
                { href: "/gallery?category=Wedding", label: "Browse wedding designs", icon: Heart },
                { href: "/dashboard/orders", label: "View orders & receipts", icon: ShoppingBag },
                { href: "/dashboard/profile", label: "Update your details", icon: Check },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center justify-between border border-ink/10 px-3 py-2.5 text-[0.7rem] font-light text-stone transition hover:border-gold/40 hover:text-ink"
                >
                  <span className="flex items-center gap-2">
                    <link.icon className="h-3.5 w-3.5 text-gold" /> {link.label}
                  </span>
                  <ArrowRight className="h-3 w-3 text-mist" />
                </Link>
              ))}
            </div>
          </div>

          <div className="border border-ink/10 bg-ivory p-5">
            <div className="flex items-center justify-between">
              <Badge variant="gold">Free preview</Badge>
              <span className="text-[0.55rem] uppercase tracking-[0.12em] text-mist">Always</span>
            </div>
            <p className="mt-2 text-[0.7rem] font-light leading-relaxed text-stone">
              Customising and previewing invitations is free. Only downloads and sharing require a
              one-time purchase.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
