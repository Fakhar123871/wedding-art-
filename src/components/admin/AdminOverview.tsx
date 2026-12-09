"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgePercent,
  Bell,
  DollarSign,
  Eye,
  GalleryHorizontalEnd,
  MessageSquareQuote,
  Plus,
  ShoppingBag,
  Sparkles,
  Users,
} from "lucide-react";
import { adminCustomers, adminOrders, activityFeed, revenueSeries } from "@/data/admin";
import { templates } from "@/data/templates";
import { formatCurrency, formatDate } from "@/lib/utils";
import { AdminPageHeader, AdminPanel, AdminStatCard } from "@/components/admin/AdminUI";
import { SalesChart } from "@/components/admin/SalesChart";
import { TemplateArt } from "@/components/invitation/TemplateCard";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";

const statusVariant = {
  Paid: "success",
  Pending: "outline",
  Refunded: "rose",
  Failed: "muted",
} as const;

export function AdminOverview() {
  const revenue = revenueSeries["12m"].reduce((sum, point) => sum + point.value, 0);
  const popular = [...templates].sort((a, b) => b.sales - a.sales).slice(0, 5);
  const maxSales = popular[0]?.sales ?? 1;
  const pendingReviews = 2;

  return (
    <div className="mx-auto max-w-[1440px]">
      <AdminPageHeader
        eyebrow="Studio at a glance"
        title="Good morning, Zoya."
        description="A quiet view of the studio this week — new orders, fresh designs and the details that need you."
        actions={
          <>
            <Link href="/admin/templates" className={buttonClasses({ variant: "outline", size: "md" })}>
              <Plus className="h-3.5 w-3.5" /> Add template
            </Link>
            <Link href="/admin/orders" className={buttonClasses({ variant: "primary", size: "md" })}>
              View orders <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <AdminStatCard label="Total customers" value={adminCustomers.length} note="2 new this week" change={12} icon={<Users className="h-4 w-4" />} />
        <AdminStatCard label="Total templates" value={templates.length} note="3 added this month" change={8} icon={<GalleryHorizontalEnd className="h-4 w-4" />} />
        <AdminStatCard label="Paid orders" value={adminOrders.filter((order) => order.status === "Paid").length} note={`${adminOrders.length} orders all time`} change={18} icon={<ShoppingBag className="h-4 w-4" />} />
        <AdminStatCard label="Total revenue" value={formatCurrency(revenue)} note="After refunds" change={22} icon={<DollarSign className="h-4 w-4" />} tone="dark" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <SalesChart />

        <AdminPanel
          title="Popular templates"
          description="By all-time sales"
          action={
            <Link href="/admin/templates" className="text-[0.55rem] uppercase tracking-[0.12em] text-gold-deep">
              Manage
            </Link>
          }
          bodyClassName="p-4"
        >
          <div className="space-y-3">
            {popular.map((template, index) => (
              <div key={template.id} className="flex items-center gap-3">
                <span className="w-4 shrink-0 font-serif text-sm text-gold/60">{String(index + 1).padStart(2, "0")}</span>
                <div className="w-9 shrink-0 overflow-hidden border border-ink/10">
                  <TemplateArt template={template} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.72rem] text-ink">{template.title}</p>
                  <div className="mt-1 h-[2px] w-full bg-ink/8">
                    <div className="h-full bg-gold/60" style={{ width: `${(template.sales / maxSales) * 100}%` }} />
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-[0.62rem] text-stone">{template.sales.toLocaleString()}</p>
                  <p className="text-[0.48rem] uppercase tracking-[0.1em] text-mist">sales</p>
                </div>
              </div>
            ))}
          </div>
        </AdminPanel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <AdminPanel
          title="Recent orders"
          description="The latest purchases across the studio"
          action={
            <Link href="/admin/orders" className="flex items-center gap-1 text-[0.55rem] uppercase tracking-[0.12em] text-gold-deep">
              All orders <ArrowRight className="h-3 w-3" />
            </Link>
          }
          bodyClassName="p-0"
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left">
              <thead>
                <tr className="border-b border-ink/10 text-[0.48rem] uppercase tracking-[0.14em] text-mist">
                  <th className="px-5 py-3 font-normal">Order</th>
                  <th className="px-3 py-3 font-normal">Customer</th>
                  <th className="px-3 py-3 font-normal">Design</th>
                  <th className="px-3 py-3 font-normal">Amount</th>
                  <th className="px-3 py-3 font-normal">Status</th>
                  <th className="px-5 py-3 font-normal">Date</th>
                </tr>
              </thead>
              <tbody>
                {adminOrders.slice(0, 6).map((order) => (
                  <tr key={order.id} className="border-b border-ink/8 text-[0.68rem] last:border-0 hover:bg-cream/30">
                    <td className="px-5 py-3 font-serif text-[0.78rem] text-ink">{order.id}</td>
                    <td className="px-3 py-3 font-light text-stone">{order.customer}</td>
                    <td className="px-3 py-3 font-light text-stone">{order.template}</td>
                    <td className="px-3 py-3 text-ink">{formatCurrency(order.amount)}</td>
                    <td className="px-3 py-3"><Badge variant={statusVariant[order.status]}>{order.status}</Badge></td>
                    <td className="px-5 py-3 font-light text-mist">{formatDate(order.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminPanel>

        <div className="min-w-0 space-y-4">
          <AdminPanel
            title="Needs attention"
            description="A little studio housekeeping"
            bodyClassName="p-4"
            action={<Bell className="h-4 w-4 text-gold/60" />}
          >
            <div className="space-y-2">
              <Link href="/admin/reviews" className="flex items-center justify-between gap-3 border border-ink/10 p-3 transition hover:border-gold/40">
                <span className="flex items-center gap-2.5">
                  <MessageSquareQuote className="h-4 w-4 text-gold" />
                  <span>
                    <span className="block text-[0.7rem] text-ink">{pendingReviews} reviews awaiting approval</span>
                    <span className="block text-[0.55rem] text-mist">Keep the gallery honest and warm</span>
                  </span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-mist" />
              </Link>
              <Link href="/admin/coupons" className="flex items-center justify-between gap-3 border border-ink/10 p-3 transition hover:border-gold/40">
                <span className="flex items-center gap-2.5">
                  <BadgePercent className="h-4 w-4 text-gold" />
                  <span>
                    <span className="block text-[0.7rem] text-ink">One coupon is nearly exhausted</span>
                    <span className="block text-[0.55rem] text-mist">STUDIO25 · 18 redemptions left</span>
                  </span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-mist" />
              </Link>
              <Link href="/admin/media" className="flex items-center justify-between gap-3 border border-ink/10 p-3 transition hover:border-gold/40">
                <span className="flex items-center gap-2.5">
                  <Eye className="h-4 w-4 text-gold" />
                  <span>
                    <span className="block text-[0.7rem] text-ink">14 media assets in use</span>
                    <span className="block text-[0.55rem] text-mist">Review unused artwork this month</span>
                  </span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-mist" />
              </Link>
            </div>
          </AdminPanel>

          <AdminPanel title="Studio activity" description="The last few moments" bodyClassName="p-4">
            <div className="space-y-0">
              {activityFeed.map((item, index) => (
                <div key={item.id} className={`flex gap-3 py-2.5 ${index > 0 ? "border-t border-ink/10" : ""}`}>
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-gold/25 bg-gold/[0.05] text-gold-deep">
                    <Sparkles className="h-2.5 w-2.5" />
                  </span>
                  <div>
                    <p className="text-[0.66rem] font-light leading-relaxed text-stone">{item.text}</p>
                    <p className="mt-0.5 text-[0.48rem] uppercase tracking-[0.1em] text-mist">{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </AdminPanel>
        </div>
      </div>
    </div>
  );
}
