"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  CreditCard,
  Download,
  Receipt,
  Search,
  ShieldCheck,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import type { Order } from "@/types";
import { useStore } from "@/lib/store";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { getTemplate } from "@/data/templates";
import { cn } from "@/lib/utils";

const statusStyles: Record<Order["status"], "success" | "outline" | "rose" | "muted"> = {
  Paid: "success",
  Pending: "outline",
  Refunded: "rose",
  Failed: "muted",
};

export function OrdersClient() {
  const { orders, toast } = useStore();
  const [status, setStatus] = useState<"all" | Order["status"]>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Order | null>(null);

  const filtered = orders
    .filter((order) => (status === "all" ? true : order.status === status))
    .filter((order) => {
      if (!query.trim()) return true;
      const search = query.toLowerCase();
      return (
        order.id.toLowerCase().includes(search) ||
        order.template.toLowerCase().includes(search) ||
        order.email.toLowerCase().includes(search)
      );
    });

  const paid = orders.filter((order) => order.status === "Paid").reduce((sum, order) => sum + order.amount, 0);
  const refunded = orders.filter((order) => order.status === "Refunded").reduce((sum, order) => sum + order.amount, 0);

  const downloadInvoice = (order: Order) => {
    const template = getTemplate(order.templateId);
    const content = [
      "INVITATIONARTS — INVOICE",
      "Fine Digital Invitations",
      "",
      `Invoice: ${order.id}`,
      `Date: ${order.date}`,
      `Status: ${order.status}`,
      "",
      `Billed to: ${order.customer}`,
      `Email: ${order.email}`,
      "",
      `Design: ${order.template}`,
      template ? `Event: ${template.content.bride} & ${template.content.groom}` : "",
      `Amount: ${formatCurrency(order.amount, 2)}`,
      `Payment method: ${order.method}`,
      "",
      "Thank you for choosing InvitationArts.",
      "This is a demonstration invoice — no real payment has been taken.",
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `invoice-${order.id}.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast("Invoice downloaded", `${order.id} has been saved to your device.`);
  };

  const summary = [
    { label: "Total orders", value: orders.length, icon: ShoppingBag },
    { label: "Total paid", value: formatCurrency(paid), icon: Wallet },
    { label: "Refunded", value: formatCurrency(refunded), icon: Receipt },
    { label: "Payment methods", value: `${new Set(orders.map((order) => order.method)).size} types`, icon: CreditCard },
  ];

  return (
    <div className="mx-auto max-w-[1220px]">
      <div className="flex flex-col gap-4 border-b border-ink/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-gold">Purchase history</p>
          <h2 className="mt-1 font-serif text-[2rem] leading-tight text-ink sm:text-[2.4rem]">
            Your orders, beautifully kept.
          </h2>
          <p className="mt-2 max-w-lg text-[0.8rem] font-light leading-relaxed text-stone">
            Every purchase, invoice and unlocked download in one place. All transactions here are a
            frontend demonstration.
          </p>
        </div>
        <Link href="/gallery" className={buttonClasses({ variant: "outline", size: "md" })}>
          Browse designs <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 border border-ink/10 bg-ivory lg:grid-cols-4">
        {summary.map((item, index) => (
          <div key={item.label} className={cn("p-5", index > 0 && "border-l border-ink/10", index > 1 && "max-lg:border-t")}>
            <div className="flex items-center justify-between">
              <p className="text-[0.52rem] uppercase tracking-[0.15em] text-mist">{item.label}</p>
              <item.icon className="h-3.5 w-3.5 text-gold/60" />
            </div>
            <p className="mt-2 font-serif text-2xl leading-none text-ink">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {["all", "Paid", "Pending", "Refunded", "Failed"].map((item) => (
            <button
              key={item}
              onClick={() => setStatus(item as typeof status)}
              className={cn(
                "border px-3 py-1.5 text-[0.58rem] uppercase tracking-[0.1em] transition",
                status === item ? "border-ink bg-ink text-ivory" : "border-ink/12 text-stone hover:border-ink/30",
              )}
            >
              {item === "all" ? "All" : item}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-60">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mist" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Order, design or email…"
            className="h-9 w-full border border-ink/12 bg-ivory pl-9 pr-3 text-[0.68rem] font-light text-ink placeholder:text-mist focus:border-gold focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-4 border border-ink/10 bg-ivory">
        {filtered.length ? (
          <>
            <div className="hidden grid-cols-[1.1fr_1.5fr_1fr_0.8fr_0.8fr_0.7fr] gap-3 border-b border-ink/10 px-5 py-3 text-[0.5rem] uppercase tracking-[0.14em] text-mist md:grid">
              <span>Order</span>
              <span>Invitation</span>
              <span>Date</span>
              <span>Total</span>
              <span>Status</span>
              <span className="text-right">Details</span>
            </div>
            {filtered.map((order) => (
              <div
                key={order.id}
                className="grid gap-3 border-b border-ink/10 px-4 py-4 last:border-b-0 md:grid-cols-[1.1fr_1.5fr_1fr_0.8fr_0.8fr_0.7fr] md:items-center md:px-5"
              >
                <div>
                  <p className="font-serif text-base text-ink">{order.id}</p>
                  <p className="text-[0.58rem] font-light text-mist md:hidden">{formatDate(order.date)}</p>
                </div>
                <div>
                  <p className="text-[0.78rem] text-ink">{order.template}</p>
                  <p className="text-[0.6rem] font-light text-mist">{order.method}</p>
                </div>
                <p className="hidden text-[0.7rem] font-light text-stone md:block">{formatDate(order.date)}</p>
                <p className="text-[0.76rem] text-ink">{formatCurrency(order.amount, 2)}</p>
                <div>
                  <Badge variant={statusStyles[order.status]}>{order.status}</Badge>
                </div>
                <div className="text-left md:text-right">
                  <button
                    onClick={() => setSelected(order)}
                    className="inline-flex items-center gap-1.5 border border-ink/15 px-2.5 py-1.5 text-[0.55rem] uppercase tracking-[0.1em] text-stone transition hover:border-gold hover:text-gold-deep"
                  >
                    View <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </>
        ) : (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/30 text-gold">
              <Receipt className="h-4 w-4" />
            </span>
            <p className="mt-4 font-serif text-xl">No orders match.</p>
            <p className="mt-1 text-sm font-light text-stone">Try a different status or search term.</p>
            <button
              onClick={() => {
                setStatus("all");
                setQuery("");
              }}
              className={buttonClasses({ variant: "outline", size: "md", className: "mt-5" })}
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center gap-2 text-[0.62rem] font-light text-mist">
        <ShieldCheck className="h-3.5 w-3.5 text-[#5e775f]" />
        All orders are mock records created by the frontend demonstration.
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        eyebrow={selected?.id}
        title="Order details"
        description="A record of your purchase, ready for your bookkeeping."
        size="md"
        footer={
          selected && (
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={() => setSelected(null)}>
                Close
              </Button>
              <Button variant="primary" onClick={() => downloadInvoice(selected)} icon={<Download className="h-3.5 w-3.5" />}>
                Download invoice
              </Button>
            </div>
          )
        }
      >
        {selected && (
          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[0.55rem] uppercase tracking-[0.16em] text-mist">Order reference</p>
                <p className="mt-1 font-serif text-2xl">{selected.id}</p>
              </div>
              <Badge variant={statusStyles[selected.status]}>{selected.status}</Badge>
            </div>
            <div className="mt-5 grid gap-4 border-y border-ink/10 py-5 sm:grid-cols-2">
              {[
                { label: "Invitation", value: selected.template },
                { label: "Amount", value: formatCurrency(selected.amount, 2) },
                { label: "Date", value: formatDate(selected.date) },
                { label: "Payment method", value: selected.method },
                { label: "Customer", value: selected.customer },
                { label: "Email", value: selected.email },
              ].map((field) => (
                <div key={field.label}>
                  <p className="text-[0.52rem] uppercase tracking-[0.14em] text-mist">{field.label}</p>
                  <p className="mt-1 text-[0.78rem] font-light text-ink">{field.value}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-start gap-2.5 border border-ink/10 bg-cream/30 p-3.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#5e775f]" />
              <p className="text-[0.68rem] font-light leading-relaxed text-stone">
                This invoice is a frontend demonstration. No real payment was taken and no account
                data was stored on a server.
              </p>
            </div>
            {selected.status === "Paid" && (
              <Link
                href={`/invitation/${selected.templateId}`}
                className="mt-4 inline-flex items-center gap-1.5 text-[0.6rem] uppercase tracking-[0.14em] text-gold-deep"
              >
                View the invitation <ArrowRight className="h-3 w-3" />
              </Link>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
