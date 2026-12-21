"use client";

import { useMemo, useState } from "react";
import { BadgePercent, Copy, Pencil, Plus, Search, Tag, Trash2 } from "lucide-react";
import type { Coupon } from "@/data/admin";
import { adminCoupons } from "@/data/admin";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { AdminPageHeader, AdminStatCard, AdminEmpty } from "@/components/admin/AdminUI";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";

type FormState = {
  id?: string;
  code: string;
  type: Coupon["type"];
  value: string;
  limit: string;
  expires: string;
  active: boolean;
};

const emptyForm: FormState = {
  code: "",
  type: "Percentage",
  value: "10",
  limit: "100",
  expires: "2027-06-30",
  active: true,
};

export function AdminCoupons() {
  const { toast } = useStore();
  const [coupons, setCoupons] = useState<Coupon[]>(() => adminCoupons);
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<Coupon | null>(null);

  const filtered = useMemo(
    () =>
      coupons.filter((coupon) => {
        if (!query.trim()) return true;
        const search = query.toLowerCase();
        return coupon.code.toLowerCase().includes(search) || coupon.type.toLowerCase().includes(search);
      }),
    [coupons, query],
  );

  const totalUses = coupons.reduce((sum, coupon) => sum + coupon.uses, 0);
  const active = coupons.filter((coupon) => coupon.active).length;

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (coupon: Coupon) => {
    setEditing(coupon);
    setForm({
      id: coupon.id,
      code: coupon.code,
      type: coupon.type,
      value: String(coupon.value),
      limit: String(coupon.limit),
      expires: coupon.expires,
      active: coupon.active,
    });
    setErrors({});
    setModalOpen(true);
  };

  const save = () => {
    const next: Record<string, string> = {};
    if (!form.code.trim()) next.code = "A coupon code is required.";
    if (coupons.some((coupon) => coupon.code.toLowerCase() === form.code.trim().toLowerCase() && coupon.id !== editing?.id)) {
      next.code = "That code already exists.";
    }
    if (!form.value || Number(form.value) <= 0) next.value = "Set a value.";
    if (!form.limit || Number(form.limit) <= 0) next.limit = "Set a redemption limit.";
    setErrors(next);
    if (Object.keys(next).length) return;

    if (editing) {
      setCoupons((current) =>
        current.map((coupon) =>
          coupon.id === editing.id
            ? {
                ...coupon,
                code: form.code.trim().toUpperCase(),
                type: form.type,
                value: Number(form.value),
                limit: Number(form.limit),
                expires: form.expires,
                active: form.active,
              }
            : coupon,
        ),
      );
      toast("Coupon updated", `${form.code.toUpperCase()} has been saved.`);
    } else {
      const coupon: Coupon = {
        id: `cp-${Date.now()}`,
        code: form.code.trim().toUpperCase(),
        type: form.type,
        value: Number(form.value),
        limit: Number(form.limit),
        uses: 0,
        expires: form.expires,
        active: form.active,
      };
      setCoupons((current) => [coupon, ...current]);
      toast("Coupon created", `${coupon.code} is ready to share.`);
    }
    setModalOpen(false);
  };

  const toggle = (coupon: Coupon) => {
    setCoupons((current) =>
      current.map((item) => (item.id === coupon.id ? { ...item, active: !item.active } : item)),
    );
    toast(coupon.active ? "Coupon paused" : "Coupon activated", coupon.code, "info");
  };

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast("Coupon code copied", code);
    } catch {
      toast("Coupon code", code, "info");
    }
  };

  return (
    <div className="mx-auto max-w-[1440px]">
      <AdminPageHeader
        eyebrow="Marketing"
        title="Coupons"
        description="Create considered offers for seasonal collections, studio friends and returning couples."
        actions={
          <Button variant="primary" size="md" onClick={openNew} icon={<Plus className="h-3.5 w-3.5" />}>
            New coupon
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <AdminStatCard label="Total coupons" value={coupons.length} note="All campaigns" icon={<Tag className="h-4 w-4" />} />
        <AdminStatCard label="Active" value={active} note="Accepting redemptions" icon={<BadgePercent className="h-4 w-4" />} />
        <AdminStatCard label="Redemptions" value={totalUses} note="Across all codes" change={16} icon={<Copy className="h-4 w-4" />} />
        <AdminStatCard label="Top code" value="WELCOME5" note="310 redemptions" tone="gold" icon={<BadgePercent className="h-4 w-4" />} />
      </div>

      <div className="mt-4 border border-ink/10 bg-ivory">
        <div className="flex flex-col gap-3 border-b border-ink/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-serif text-lg">Discount codes</h3>
            <p className="text-[0.6rem] font-light text-mist">Try ART10 and LOVE20 at checkout.</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mist" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search coupon code…"
              className="h-9 w-full border border-ink/12 bg-white/50 pl-9 pr-3 text-[0.66rem] font-light text-ink placeholder:text-mist focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        {filtered.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left">
              <thead>
                <tr className="border-b border-ink/10 text-[0.48rem] uppercase tracking-[0.14em] text-mist">
                  <th className="px-4 py-3 font-normal">Code</th>
                  <th className="px-3 py-3 font-normal">Discount</th>
                  <th className="px-3 py-3 font-normal">Redemptions</th>
                  <th className="px-3 py-3 font-normal">Expires</th>
                  <th className="px-3 py-3 font-normal">Status</th>
                  <th className="px-3 py-3 font-normal">Active</th>
                  <th className="px-4 py-3 text-right font-normal">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((coupon) => (
                  <tr key={coupon.id} className="border-b border-ink/8 last:border-0 hover:bg-cream/20">
                    <td className="px-4 py-3">
                      <button onClick={() => copy(coupon.code)} className="flex items-center gap-2 text-left">
                        <span className="border border-dashed border-ink/25 bg-cream/30 px-2 py-1 font-mono text-[0.7rem] tracking-[0.12em] text-ink">
                          {coupon.code}
                        </span>
                        <Copy className="h-3 w-3 text-mist transition hover:text-gold-deep" />
                      </button>
                    </td>
                    <td className="px-3 py-3 text-[0.68rem] text-ink">
                      {coupon.type === "Percentage" ? `${coupon.value}% off` : `${formatCurrency(coupon.value)} off`}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-20 bg-ink/8">
                          <div className="h-full bg-gold/60" style={{ width: `${Math.min(100, (coupon.uses / coupon.limit) * 100)}%` }} />
                        </div>
                        <span className="text-[0.58rem] font-light text-mist">
                          {coupon.uses}/{coupon.limit}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-[0.62rem] font-light text-stone">{formatDate(coupon.expires)}</td>
                    <td className="px-3 py-3">
                      <Badge variant={coupon.active ? "success" : "muted"}>{coupon.active ? "Active" : "Paused"}</Badge>
                    </td>
                    <td className="px-3 py-3">
                      <button
                        role="switch"
                        aria-checked={coupon.active}
                        aria-label={`Toggle ${coupon.code}`}
                        onClick={() => toggle(coupon)}
                        className={`relative h-5 w-9 rounded-full transition ${coupon.active ? "bg-gold" : "bg-ink/15"}`}
                      >
                        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${coupon.active ? "left-[18px]" : "left-0.5"}`} />
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => openEdit(coupon)}
                          aria-label={`Edit ${coupon.code}`}
                          className="flex h-7 w-7 items-center justify-center border border-ink/12 text-stone transition hover:border-gold hover:text-gold-deep"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(coupon)}
                          aria-label={`Delete ${coupon.code}`}
                          className="flex h-7 w-7 items-center justify-center border border-ink/12 text-stone transition hover:border-[#9b3f33]/50 hover:text-[#9b3f33]"
                        >
                          <Trash2 className="h-3 w-3" />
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
              title="No coupons match."
              description="Try a different code or clear your search."
              action={
                <button
                  onClick={() => setQuery("")}
                  className={buttonClasses({ variant: "outline", size: "md" })}
                >
                  Clear search
                </button>
              }
            />
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        eyebrow={editing ? "Edit coupon" : "New coupon"}
        title={editing ? `Edit ${editing.code}` : "Create a discount code"}
        description="Coupons apply to the invitation price at checkout. Try ART10 and LOVE20 in the storefront."
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={save}>
              {editing ? "Save changes" : "Create coupon"}
            </Button>
          </div>
        }
      >
        <div className="grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
          <Field label="Coupon code" htmlFor="coupon-code" error={errors.code}>
            <input
              id="coupon-code"
              value={form.code}
              onChange={(event) => {
                setForm((current) => ({ ...current, code: event.target.value.toUpperCase() }));
                setErrors((current) => ({ ...current, code: "" }));
              }}
              placeholder="ART10"
              className="input-lux h-10 font-mono uppercase tracking-[0.12em]"
            />
          </Field>
          <Field label="Type" htmlFor="coupon-type">
            <select
              id="coupon-type"
              value={form.type}
              onChange={(event) => setForm((current) => ({ ...current, type: event.target.value as Coupon["type"] }))}
              className="input-lux h-10"
            >
              <option>Percentage</option>
              <option>Fixed</option>
            </select>
          </Field>
          <Field label={form.type === "Percentage" ? "Percentage off" : "Amount off (USD)"} htmlFor="coupon-value" error={errors.value}>
            <input
              id="coupon-value"
              type="number"
              min="1"
              value={form.value}
              onChange={(event) => setForm((current) => ({ ...current, value: event.target.value }))}
              className="input-lux h-10"
            />
          </Field>
          <Field label="Redemption limit" htmlFor="coupon-limit" error={errors.limit}>
            <input
              id="coupon-limit"
              type="number"
              min="1"
              value={form.limit}
              onChange={(event) => setForm((current) => ({ ...current, limit: event.target.value }))}
              className="input-lux h-10"
            />
          </Field>
          <Field label="Expiry date" htmlFor="coupon-expiry">
            <input
              id="coupon-expiry"
              type="date"
              value={form.expires}
              onChange={(event) => setForm((current) => ({ ...current, expires: event.target.value }))}
              className="input-lux h-10"
            />
          </Field>
          <Field label="Visibility">
            <div className="flex h-10 items-center gap-3">
              <button
                type="button"
                role="switch"
                aria-checked={form.active}
                onClick={() => setForm((current) => ({ ...current, active: !current.active }))}
                className={`relative h-5 w-9 rounded-full transition ${form.active ? "bg-gold" : "bg-ink/15"}`}
              >
                <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${form.active ? "left-[18px]" : "left-0.5"}`} />
              </button>
              <span className="text-[0.65rem] font-light text-stone">{form.active ? "Active" : "Paused"}</span>
            </div>
          </Field>
        </div>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        eyebrow="Delete coupon"
        title={`Remove ${deleteTarget?.code ?? "this coupon"}?`}
        description="Guests will no longer be able to apply this code at checkout."
        size="sm"
        footer={
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setDeleteTarget(null)}>
              Keep coupon
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              onClick={() => {
                if (!deleteTarget) return;
                setCoupons((current) => current.filter((coupon) => coupon.id !== deleteTarget.id));
                toast("Coupon deleted", `${deleteTarget.code} has been removed.`, "info");
                setDeleteTarget(null);
              }}
            >
              Delete coupon
            </Button>
          </div>
        }
      >
        <div className="p-6 text-center">
          <p className="text-sm font-light text-stone">This only affects the local demo data.</p>
        </div>
      </Modal>
    </div>
  );
}
