"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Banknote, CreditCard, RefreshCw, Search, Wallet } from "lucide-react";
import { adminOrders } from "@/data/admin";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { AdminPageHeader, AdminStatCard, AdminPanel, AdminEmpty } from "@/components/admin/AdminUI";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

const variants = {
  Paid: "success",
  Pending: "outline",
  Refunded: "rose",
  Failed: "muted",
} as const;

export function AdminPayments() {
  const { toast } = useStore();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [payoutOpen, setPayoutOpen] = useState(false);
  const [payoutProcessing, setPayoutProcessing] = useState(false);
  const [selected, setSelected] = useState<(typeof adminOrders)[number] | null>(null);

  const paid = adminOrders.filter((order) => order.status === "Paid");
  const gross = paid.reduce((sum, order) => sum + order.amount, 0);
  const refunds = adminOrders.filter((order) => order.status === "Refunded").reduce((sum, order) => sum + order.amount, 0);
  const pending = adminOrders.filter((order) => order.status === "Pending").reduce((sum, order) => sum + order.amount, 0);
  const successRate = Math.round((paid.length / adminOrders.length) * 100);

  const methods = ["Card", "PayPal", "Apple Pay"].map((method) => {
    const subset = paid.filter((order) => order.method === method);
    return {
      method,
      count: subset.length,
      total: subset.reduce((sum, order) => sum + order.amount, 0),
    };
  });
  const methodTotal = Math.max(1, ...methods.map((item) => item.total));

  const filtered = useMemo(
    () =>
      adminOrders
        .filter((order) => (status === "all" ? true : order.status === status))
        .filter((order) => {
          if (!query.trim()) return true;
          const search = query.toLowerCase();
          return (
            order.id.toLowerCase().includes(search) ||
            order.customer.toLowerCase().includes(search) ||
            order.email.toLowerCase().includes(search) ||
            order.method.toLowerCase().includes(search)
          );
        }),
    [query, status],
  );

  const startPayout = () => {
    setPayoutProcessing(true);
    window.setTimeout(() => {
      setPayoutProcessing(false);
      setPayoutOpen(false);
      toast("Payout initiated", "A mock payout of the available balance has been started.");
    }, 1400);
  };

  return (
    <div className="mx-auto max-w-[1440px]">
      <AdminPageHeader
        eyebrow="Finance"
        title="Payments"
        description="Revenue, refunds and payouts at a glance. Every transaction is a frontend simulation — no real money moves."
        actions={
          <Button variant="primary" size="md" onClick={() => setPayoutOpen(true)} icon={<Banknote className="h-3.5 w-3.5" />}>
            Start payout
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <AdminStatCard label="Gross revenue" value={formatCurrency(gross)} note="Paid orders" change={22} icon={<Wallet className="h-4 w-4" />} />
        <AdminStatCard label="Refunds" value={formatCurrency(refunds)} note="Returned to customers" icon={<RefreshCw className="h-4 w-4" />} />
        <AdminStatCard label="Available balance" value={formatCurrency(gross - refunds)} note="Ready for payout" icon={<Banknote className="h-4 w-4" />} tone="dark" />
        <AdminStatCard label="Success rate" value={`${successRate}%`} note={`${paid.length} of ${adminOrders.length} orders`} change={4} icon={<CreditCard className="h-4 w-4" />} tone="gold" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_1.7fr]">
        <AdminPanel title="Payout account" description="Mock connected account" bodyClassName="p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/30 bg-gold/[0.06] font-serif text-lg text-gold-deep">
              IA
            </span>
            <div>
              <p className="text-[0.72rem] text-ink">InvitationArts Studio LLC</p>
              <p className="text-[0.58rem] font-light text-mist">Bank account •••• 4821 · USD</p>
            </div>
            <Badge variant="success" className="ml-auto">Verified</Badge>
          </div>
          <div className="mt-5 space-y-3 border-t border-ink/10 pt-4">
            <div className="flex items-center justify-between text-[0.66rem]">
              <span className="font-light text-stone">Gross this period</span>
              <span className="text-ink">{formatCurrency(gross)}</span>
            </div>
            <div className="flex items-center justify-between text-[0.66rem]">
              <span className="font-light text-stone">Refunds</span>
              <span className="text-[#9b3f33]">−{formatCurrency(refunds)}</span>
            </div>
            <div className="flex items-center justify-between text-[0.66rem]">
              <span className="font-light text-stone">Platform fee (8%)</span>
              <span className="text-ink">−{formatCurrency((gross - refunds) * 0.08)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-ink/10 pt-3 text-[0.72rem]">
              <span className="text-ink">Next payout</span>
              <span className="font-serif text-xl">{formatCurrency((gross - refunds) * 0.92)}</span>
            </div>
          </div>
          <p className="mt-3 text-[0.58rem] font-light leading-relaxed text-mist">
            Payouts are simulated. In production, funds would settle on a weekly schedule.
          </p>
        </AdminPanel>

        <AdminPanel title="Revenue by method" description="Paid orders only">
          <div className="space-y-5">
            {methods.map((method) => (
              <div key={method.method}>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[0.7rem] font-light text-stone">
                    <CreditCard className="h-3.5 w-3.5 text-gold" /> {method.method}
                  </span>
                  <span className="text-[0.65rem] text-ink">
                    {formatCurrency(method.total)} <span className="text-mist">· {method.count}</span>
                  </span>
                </div>
                <div className="h-1.5 w-full bg-ink/8">
                  <div className="h-full bg-gold/70" style={{ width: `${(method.total / methodTotal) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-ink/10 pt-4">
            <div>
              <p className="font-serif text-xl text-ink">{formatCurrency(pending)}</p>
              <p className="text-[0.5rem] uppercase tracking-[0.12em] text-mist">Pending</p>
            </div>
            <div>
              <p className="font-serif text-xl text-ink">{paid.length}</p>
              <p className="text-[0.5rem] uppercase tracking-[0.12em] text-mist">Paid orders</p>
            </div>
            <div>
              <p className="flex items-center gap-1 font-serif text-xl text-[#4f6b4d]">
                +22% <ArrowUpRight className="h-3 w-3" />
              </p>
              <p className="text-[0.5rem] uppercase tracking-[0.12em] text-mist">Growth</p>
            </div>
          </div>
        </AdminPanel>
      </div>

      <div className="mt-4 border border-ink/10 bg-ivory">
        <div className="flex flex-col gap-3 border-b border-ink/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-serif text-lg">Transactions</h3>
            <p className="text-[0.6rem] font-light text-mist">All payment attempts across the studio.</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mist" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search transactions…"
                className="h-9 w-full border border-ink/12 bg-white/50 pl-9 pr-3 text-[0.66rem] font-light text-ink placeholder:text-mist focus:border-gold focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["all", "Paid", "Pending", "Refunded", "Failed"].map((item) => (
                <button
                  key={item}
                  onClick={() => setStatus(item)}
                  className={`border px-2.5 py-1.5 text-[0.52rem] uppercase tracking-[0.1em] transition ${
                    status === item ? "border-ink bg-ink text-ivory" : "border-ink/12 text-stone hover:border-ink/30"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filtered.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-ink/10 text-[0.48rem] uppercase tracking-[0.14em] text-mist">
                  <th className="px-4 py-3 font-normal">Transaction</th>
                  <th className="px-3 py-3 font-normal">Customer</th>
                  <th className="px-3 py-3 font-normal">Method</th>
                  <th className="px-3 py-3 font-normal">Amount</th>
                  <th className="px-3 py-3 font-normal">Status</th>
                  <th className="px-3 py-3 font-normal">Date</th>
                  <th className="px-4 py-3 text-right font-normal">Receipt</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => (
                  <tr key={order.id} className="border-b border-ink/8 last:border-0 hover:bg-cream/20">
                    <td className="px-4 py-3 font-serif text-[0.78rem] text-ink">{order.id}</td>
                    <td className="px-3 py-3 text-[0.66rem] font-light text-stone">{order.customer}</td>
                    <td className="px-3 py-3 text-[0.62rem] font-light text-stone">{order.method}</td>
                    <td className="px-3 py-3 text-[0.68rem] text-ink">{formatCurrency(order.amount)}</td>
                    <td className="px-3 py-3"><Badge variant={variants[order.status]}>{order.status}</Badge></td>
                    <td className="px-3 py-3 text-[0.6rem] font-light text-mist">{formatDate(order.date)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setSelected(order)}
                        className="text-[0.52rem] uppercase tracking-[0.1em] text-gold-deep hover:text-ink"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-5">
            <AdminEmpty title="No transactions match." description="Try a different filter or search." />
          </div>
        )}
      </div>

      <Modal
        open={payoutOpen}
        onClose={() => setPayoutOpen(false)}
        eyebrow="Payout"
        title="Start a mock payout"
        description="This will simulate transferring the available balance to the connected studio account."
        size="sm"
        footer={
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setPayoutOpen(false)} disabled={payoutProcessing}>
              Cancel
            </Button>
            <Button variant="primary" className="flex-1" onClick={startPayout} loading={payoutProcessing}>
              Confirm payout
            </Button>
          </div>
        }
      >
        <div className="p-6 sm:p-8">
          <div className="border border-ink/10 bg-cream/30 p-4 text-center">
            <p className="text-[0.55rem] uppercase tracking-[0.14em] text-mist">Available to pay out</p>
            <p className="mt-1 font-serif text-[2.4rem] leading-none text-ink">{formatCurrency((gross - refunds) * 0.92)}</p>
            <p className="mt-2 text-[0.6rem] font-light text-mist">After refunds and the 8% platform fee</p>
          </div>
          <p className="mt-4 text-[0.66rem] font-light leading-relaxed text-stone">
            No real funds will move. This is a demonstration of the payout workflow only.
          </p>
        </div>
      </Modal>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        eyebrow={selected?.id}
        title="Transaction receipt"
        size="sm"
        description={selected ? `${selected.customer} · ${formatDate(selected.date)}` : undefined}
        footer={
          selected && (
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setSelected(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  toast("Receipt ready", `${selected.id} · ${formatCurrency(selected.amount)}`, "info");
                  setSelected(null);
                }}
              >
                Email receipt
              </Button>
            </div>
          )
        }
      >
        {selected && (
          <div className="space-y-3 p-6 sm:p-8">
            {[
              ["Transaction", selected.id],
              ["Customer", selected.customer],
              ["Email", selected.email],
              ["Design", selected.template],
              ["Method", selected.method],
              ["Amount", formatCurrency(selected.amount, 2)],
              ["Status", selected.status],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between border-b border-ink/8 pb-2 text-[0.7rem]">
                <span className="font-light text-mist">{label}</span>
                <span className="text-ink">{value}</span>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
