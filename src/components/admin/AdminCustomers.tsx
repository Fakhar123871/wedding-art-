"use client";

import { useMemo, useState } from "react";
import { Download, Mail, Search, UserPlus, Users } from "lucide-react";
import type { AdminCustomer } from "@/data/admin";
import { adminCustomers, adminOrders } from "@/data/admin";
import { formatCurrency, formatDate, initials } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { AdminPageHeader, AdminStatCard, AdminEmpty } from "@/components/admin/AdminUI";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

const statusVariant = {
  Active: "sage",
  VIP: "gold",
  New: "outline",
  Inactive: "muted",
} as const;

export function AdminCustomers() {
  const { toast } = useStore();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState<AdminCustomer | null>(null);

  const filtered = useMemo(
    () =>
      adminCustomers
        .filter((customer) => (status === "all" ? true : customer.status === status))
        .filter((customer) => {
          if (!query.trim()) return true;
          const search = query.toLowerCase();
          return (
            customer.name.toLowerCase().includes(search) ||
            customer.email.toLowerCase().includes(search) ||
            customer.location.toLowerCase().includes(search)
          );
        }),
    [query, status],
  );

  const totalSpend = adminCustomers.reduce((sum, customer) => sum + customer.spend, 0);
  const repeat = adminCustomers.filter((customer) => customer.orders > 1).length;

  const exportCsv = () => {
    const header = "Name,Email,Orders,Spend,Status,Joined,Location";
    const rows = filtered.map((customer) =>
      [customer.name, customer.email, customer.orders, customer.spend, customer.status, customer.joined, customer.location].join(","),
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "invitationarts-customers.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    toast("Customer list exported", `${filtered.length} customers saved as CSV.`);
  };

  return (
    <div className="mx-auto max-w-[1440px]">
      <AdminPageHeader
        eyebrow="People"
        title="Customers"
        description="The couples, families and hosts behind every invitation. A warm, considered community across 38 countries."
        actions={
          <>
            <Button variant="outline" size="md" onClick={exportCsv} icon={<Download className="h-3.5 w-3.5" />}>
              Export
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => toast("Customer invites", "New customer invitations are managed in the full studio.", "info")}
              icon={<UserPlus className="h-3.5 w-3.5" />}
            >
              Invite customer
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <AdminStatCard label="Customers" value={adminCustomers.length} note="All time" change={9} icon={<Users className="h-4 w-4" />} />
        <AdminStatCard label="Lifetime value" value={formatCurrency(totalSpend)} note="Across the studio" change={14} icon={<span className="font-serif text-sm">$</span>} />
        <AdminStatCard label="Repeat collectors" value={repeat} note="More than one invitation" change={6} icon={<UserPlus className="h-4 w-4" />} />
        <AdminStatCard label="VIP customers" value={adminCustomers.filter((customer) => customer.status === "VIP").length} note="Highest lifetime value" icon={<Badge variant="gold">VIP</Badge>} />
      </div>

      <div className="mt-4 border border-ink/10 bg-ivory">
        <div className="flex flex-col gap-3 border-b border-ink/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mist" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, email or place…"
              className="h-9 w-full border border-ink/12 bg-white/50 pl-9 pr-3 text-[0.68rem] font-light text-ink placeholder:text-mist focus:border-gold focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["all", "Active", "VIP", "New", "Inactive"].map((item) => (
              <button
                key={item}
                onClick={() => setStatus(item)}
                className={`border px-3 py-1.5 text-[0.55rem] uppercase tracking-[0.1em] transition ${
                  status === item ? "border-ink bg-ink text-ivory" : "border-ink/12 text-stone hover:border-ink/30"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {filtered.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] text-left">
              <thead>
                <tr className="border-b border-ink/10 text-[0.48rem] uppercase tracking-[0.14em] text-mist">
                  <th className="px-4 py-3 font-normal">Customer</th>
                  <th className="px-3 py-3 font-normal">Location</th>
                  <th className="px-3 py-3 font-normal">Orders</th>
                  <th className="px-3 py-3 font-normal">Lifetime spend</th>
                  <th className="px-3 py-3 font-normal">Status</th>
                  <th className="px-3 py-3 font-normal">Joined</th>
                  <th className="px-4 py-3 text-right font-normal">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((customer) => (
                  <tr key={customer.id} className="border-b border-ink/8 last:border-0 hover:bg-cream/20">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-cream font-sans text-[0.55rem] tracking-wide text-gold-deep">
                          {customer.initials}
                        </span>
                        <div>
                          <p className="text-[0.72rem] text-ink">{customer.name}</p>
                          <p className="text-[0.55rem] font-light text-mist">{customer.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-[0.65rem] font-light text-stone">{customer.location}</td>
                    <td className="px-3 py-3 text-[0.65rem] font-light text-stone">{customer.orders}</td>
                    <td className="px-3 py-3 text-[0.7rem] text-ink">{formatCurrency(customer.spend)}</td>
                    <td className="px-3 py-3"><Badge variant={statusVariant[customer.status]}>{customer.status}</Badge></td>
                    <td className="px-3 py-3 text-[0.62rem] font-light text-mist">{formatDate(customer.joined)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <a
                          href={`mailto:${customer.email}`}
                          aria-label={`Email ${customer.name}`}
                          className="flex h-7 w-7 items-center justify-center border border-ink/12 text-stone transition hover:border-gold hover:text-gold-deep"
                        >
                          <Mail className="h-3 w-3" />
                        </a>
                        <button
                          onClick={() => setSelected(customer)}
                          className="flex h-7 items-center justify-center border border-ink/12 px-2 text-[0.5rem] uppercase tracking-[0.08em] text-stone transition hover:border-gold hover:text-gold-deep"
                        >
                          View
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
              title="No customers match."
              description="Try another search or status."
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
        eyebrow="Customer profile"
        title={selected?.name}
        description={selected ? `${selected.location} · Joined ${formatDate(selected.joined)}` : undefined}
        size="md"
        footer={
          selected && (
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="outline" onClick={() => setSelected(null)}>
                Close
              </Button>
              <a href={`mailto:${selected.email}`} className={buttonClasses({ variant: "primary", size: "md" })}>
                <Mail className="h-3.5 w-3.5" /> Send email
              </a>
            </div>
          )
        }
      >
        {selected && (
          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-4 border-b border-ink/10 pb-5">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-cream font-serif text-lg text-gold-deep">
                {initials(selected.name)}
              </span>
              <div className="flex-1">
                <Badge variant={statusVariant[selected.status]}>{selected.status}</Badge>
                <p className="mt-2 text-[0.72rem] font-light text-stone">{selected.email}</p>
              </div>
              <div className="text-right">
                <p className="font-serif text-2xl">{formatCurrency(selected.spend)}</p>
                <p className="text-[0.5rem] uppercase tracking-[0.12em] text-mist">Lifetime value</p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {[
                { label: "Orders", value: selected.orders },
                { label: "Customer ID", value: selected.id },
                { label: "Joined", value: formatDate(selected.joined) },
              ].map((item) => (
                <div key={item.label} className="border border-ink/10 p-3">
                  <p className="text-[0.48rem] uppercase tracking-[0.12em] text-mist">{item.label}</p>
                  <p className="mt-1 text-[0.7rem] text-ink">{item.value}</p>
                </div>
              ))}
            </div>
            <div className="mt-5">
              <p className="mb-2 text-[0.52rem] uppercase tracking-[0.14em] text-stone">Recent orders</p>
              <div className="divide-y divide-ink/10 border border-ink/10">
                {adminOrders.filter((order) => order.email === selected.email).slice(0, 3).map((order) => (
                  <div key={order.id} className="flex items-center justify-between px-3 py-2.5 text-[0.65rem]">
                    <div>
                      <p className="text-ink">{order.template}</p>
                      <p className="text-[0.55rem] font-light text-mist">{order.id} · {formatDate(order.date)}</p>
                    </div>
                    <span className="text-ink">{formatCurrency(order.amount)}</span>
                  </div>
                ))}
                {adminOrders.filter((order) => order.email === selected.email).length === 0 && (
                  <p className="px-3 py-5 text-center text-[0.65rem] font-light text-mist">No orders recorded for this customer yet.</p>
                )}
              </div>
            </div>
            <p className="mt-4 text-[0.6rem] font-light leading-relaxed text-mist">
              Contact details are mock data. In a production studio, this panel would also show notes,
              email history and invitation links.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
