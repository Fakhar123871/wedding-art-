"use client";

import { useMemo, useState } from "react";
import { Download, Eye, Receipt, Search, ShoppingBag, Undo2 } from "lucide-react";
import type { Order } from "@/types";
import { adminOrders } from "@/data/admin";
import { getTemplate } from "@/data/templates";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { AdminPageHeader, AdminStatCard, AdminEmpty } from "@/components/admin/AdminUI";
import { TemplateArt } from "@/components/invitation/TemplateCard";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

const statusVariant = {
  Paid: "success",
  Pending: "outline",
  Refunded: "rose",
  Failed: "muted",
} as const;

export function AdminOrdersPage() {
  const { toast } = useStore();
  const [orders, setOrders] = useState<Order[]>(() => adminOrders);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState<Order | null>(null);

  const filtered = useMemo(
    () =>
      orders
        .filter((order) => (status === "all" ? true : order.status === status))
        .filter((order) => {
          if (!query.trim()) return true;
          const search = query.toLowerCase();
          return (
            order.id.toLowerCase().includes(search) ||
            order.customer.toLowerCase().includes(search) ||
            order.template.toLowerCase().includes(search) ||
            order.email.toLowerCase().includes(search)
          );
        }),
    [orders, query, status],
  );

  const revenue = orders.filter((order) => order.status === "Paid").reduce((sum, order) => sum + order.amount, 0);
  const refunded = orders.filter((order) => order.status === "Refunded").reduce((sum, order) => sum + order.amount, 0);

  const setOrderStatus = (order: Order, next: Order["status"]) => {
    setOrders((current) => current.map((item) => (item.id === order.id ? { ...item, status: next } : item)));
    setSelected((current) => (current && current.id === order.id ? { ...current, status: next } : current));
    toast(`Order marked ${next.toLowerCase()}`, `${order.id} has been updated.`, "info");
  };

  const exportCsv = () => {
    const header = "Order,Customer,Email,Template,Amount,Status,Method,Date";
    const rows = filtered.map((order) =>
      [order.id, order.customer, order.email, order.template, order.amount, order.status, order.method, order.date].join(","),
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "invitationarts-orders.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    toast("Orders exported", `${filtered.length} orders saved as CSV.`);
  };

  return (
    <div className="mx-auto max-w-[1440px]">
      <AdminPageHeader
        eyebrow="Commerce"
        title="Orders"
        description="Every purchase across the collection, from paid to pending. View details, issue refunds and keep the studio books tidy."
        actions={
          <Button variant="outline" size="md" onClick={exportCsv} icon={<Download className="h-3.5 w-3.5" />}>
            Export orders
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <AdminStatCard label="Total orders" value={orders.length} note="All time" icon={<ShoppingBag className="h-4 w-4" />} />
        <AdminStatCard label="Paid revenue" value={formatCurrency(revenue)} note="Excluding refunds" icon={<Receipt className="h-4 w-4" />} />
        <AdminStatCard label="Refunds" value={formatCurrency(refunded)} note={`${orders.filter((order) => order.status === "Refunded").length} orders`} icon={<Undo2 className="h-4 w-4" />} />
        <AdminStatCard label="Needs action" value={orders.filter((order) => order.status === "Pending" || order.status === "Failed").length} note="Pending or failed" icon={<Eye className="h-4 w-4" />} tone="gold" />
      </div>

      <div className="mt-4 border border-ink/10 bg-ivory">
        <div className="flex flex-col gap-3 border-b border-ink/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mist" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Order, customer or design…"
              className="h-9 w-full border border-ink/12 bg-white/50 pl-9 pr-3 text-[0.68rem] font-light text-ink placeholder:text-mist focus:border-gold focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["all", "Paid", "Pending", "Refunded", "Failed"].map((item) => (
              <button
                key={item}
                onClick={() => setStatus(item)}
                className={`border px-3 py-1.5 text-[0.55rem] uppercase tracking-[0.1em] transition ${
                  status === item ? "border-ink bg-ink text-ivory" : "border-ink/12 text-stone hover:border-ink/30"
                }`}
              >
                {item === "all" ? "All orders" : item}
              </button>
            ))}
          </div>
        </div>

        {filtered.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[940px] text-left">
              <thead>
                <tr className="border-b border-ink/10 text-[0.48rem] uppercase tracking-[0.14em] text-mist">
                  <th className="px-4 py-3 font-normal">Order ID</th>
                  <th className="px-3 py-3 font-normal">Customer</th>
                  <th className="px-3 py-3 font-normal">Design</th>
                  <th className="px-3 py-3 font-normal">Amount</th>
                  <th className="px-3 py-3 font-normal">Payment</th>
                  <th className="px-3 py-3 font-normal">Status</th>
                  <th className="px-3 py-3 font-normal">Date</th>
                  <th className="px-4 py-3 text-right font-normal">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => (
                  <tr key={order.id} className="border-b border-ink/8 last:border-0 hover:bg-cream/20">
                    <td className="px-4 py-3 font-serif text-[0.8rem] text-ink">{order.id}</td>
                    <td className="px-3 py-3">
                      <p className="text-[0.68rem] text-ink">{order.customer}</p>
                      <p className="text-[0.55rem] font-light text-mist">{order.email}</p>
                    </td>
                    <td className="px-3 py-3 text-[0.65rem] font-light text-stone">{order.template}</td>
                    <td className="px-3 py-3 text-[0.7rem] text-ink">{formatCurrency(order.amount)}</td>
                    <td className="px-3 py-3 text-[0.62rem] font-light text-stone">{order.method}</td>
                    <td className="px-3 py-3"><Badge variant={statusVariant[order.status]}>{order.status}</Badge></td>
                    <td className="px-3 py-3 text-[0.62rem] font-light text-mist">{formatDate(order.date)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => setSelected(order)}
                          aria-label={`View ${order.id}`}
                          className="flex h-7 w-7 items-center justify-center border border-ink/12 text-stone transition hover:border-gold hover:text-gold-deep"
                        >
                          <Eye className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-5">
            <AdminEmpty
              title="No orders match."
              description="Try another status or search term."
              action={
                <button
                  onClick={() => {
                    setQuery("");
                    setStatus("all");
                  }}
                  className={buttonClasses({ variant: "outline", size: "md" })}
                >
                  Clear filters
                </button>
              }
            />
          </div>
        )}
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        eyebrow={selected?.id}
        title="Order details"
        description={selected ? `${selected.customer} · ${formatDate(selected.date)}` : undefined}
        size="lg"
        footer={
          selected && (
            <div className="flex flex-wrap justify-between gap-2">
              <div className="flex gap-2">
                {selected.status === "Pending" && (
                  <Button variant="primary" size="md" onClick={() => setOrderStatus(selected, "Paid")}>
                    Mark as paid
                  </Button>
                )}
                {selected.status === "Paid" && (
                  <Button variant="outline" size="md" onClick={() => setOrderStatus(selected, "Refunded")}>
                    Issue refund
                  </Button>
                )}
              </div>
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  const line = `${selected.id} · ${selected.customer} · ${selected.template} · ${formatCurrency(selected.amount)} · ${selected.status}`;
                  toast("Order receipt ready", line, "info");
                }}
                icon={<Receipt className="h-3.5 w-3.5" />}
              >
                Send receipt
              </Button>
            </div>
          )
        }
      >
        {selected && (
          <div className="p-6 sm:p-8">
            <div className="flex flex-col gap-4 border-b border-ink/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="w-16 shrink-0 overflow-hidden border border-ink/10">
                  {getTemplate(selected.templateId) && <TemplateArt template={getTemplate(selected.templateId)!} />}
                </div>
                <div>
                  <p className="text-[0.52rem] uppercase tracking-[0.14em] text-gold">{selected.method}</p>
                  <p className="mt-1 font-serif text-xl">{selected.template}</p>
                  <p className="text-[0.62rem] font-light text-mist">{selected.id}</p>
                </div>
              </div>
              <div className="sm:text-right">
                <p className="font-serif text-2xl">{formatCurrency(selected.amount, 2)}</p>
                <Badge variant={statusVariant[selected.status]}>{selected.status}</Badge>
              </div>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {[
                { label: "Customer", value: selected.customer },
                { label: "Email", value: selected.email },
                { label: "Payment method", value: selected.method },
                { label: "Order date", value: formatDate(selected.date) },
                { label: "Design ID", value: selected.templateId },
                { label: "Fulfilment", value: "Digital · Instant" },
              ].map((field) => (
                <div key={field.label}>
                  <p className="text-[0.5rem] uppercase tracking-[0.14em] text-mist">{field.label}</p>
                  <p className="mt-1 text-[0.75rem] font-light text-ink">{field.value}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-start gap-2.5 border border-ink/10 bg-cream/30 p-3.5">
              <Receipt className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <p className="text-[0.66rem] font-light leading-relaxed text-stone">
                Payments in this studio are simulated. In production this panel would connect to the
                payment processor and trigger download access automatically.
              </p>
            </div>
            <button
              onClick={() => {
                setSelected(null);
                toast("Opening customer record", selected.customer, "info");
              }}
              className="mt-4 text-[0.58rem] uppercase tracking-[0.14em] text-gold-deep"
            >
              View customer record →
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
