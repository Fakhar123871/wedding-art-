"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  Download,
  Lock,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Wallet,
} from "lucide-react";
import { getTemplate } from "@/data/templates";
import { useStore } from "@/lib/store";
import { downloadInvitation, formatCurrency, buildDefaultCanvas } from "@/lib/utils";
import { TemplateArt } from "@/components/invitation/TemplateCard";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";

const countries = ["United States", "United Kingdom", "Pakistan", "United Arab Emirates", "Canada", "Australia", "Other"];

type Method = "Card" | "PayPal" | "Apple Pay";
type Errors = Record<string, string>;

export function CheckoutClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateId = searchParams.get("template") ?? "";
  const template = getTemplate(templateId);
  const { user, isPurchased, completePurchase, toast } = useStore();

  const [billing, setBilling] = useState({
    firstName: user?.name.split(" ")[0] ?? "",
    lastName: user?.name.split(" ").slice(1).join(" ") ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    address: "",
    city: "",
    country: "United States",
  });
  const [method, setMethod] = useState<Method>("Card");
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "", name: "" });
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; amount: number } | null>(null);
  const [addon, setAddon] = useState(false);
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [processing, setProcessing] = useState(false);
  const [declined, setDeclined] = useState(false);
  const [success, setSuccess] = useState<{ orderId: string; amount: number } | null>(null);

  const canvas = useMemo(() => (template ? buildDefaultCanvas(template) : null), [template]);
  const owned = template ? isPurchased(template.id) : false;
  const subtotal = template?.price ?? 0;
  const discount = coupon?.amount ?? 0;
  const addonPrice = addon ? 49 : 0;
  const total = Math.max(0, subtotal - discount + addonPrice);

  useEffect(() => {
    router.prefetch("/dashboard/invitations");
  }, [router]);

  if (!template) {
    return (
      <section className="container-lux flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/30 text-gold">
          <ShoppingBag className="h-6 w-6" strokeWidth={1.2} />
        </span>
        <p className="eyebrow mt-6 text-gold">Your cart</p>
        <h1 className="mt-3 font-serif text-4xl text-ink">Nothing here yet.</h1>
        <p className="mt-3 max-w-sm text-sm font-light leading-relaxed text-stone">
          Choose a design you love, customise it in the studio and return here to complete your
          purchase.
        </p>
        <Link href="/gallery" className={buttonClasses({ variant: "primary", size: "lg", className: "mt-7" })}>
          Browse the gallery <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>
    );
  }

  if (owned && !success) {
    return (
      <section className="container-lux py-16 sm:py-20">
        <div className="mx-auto max-w-2xl border border-gold/25 bg-ivory p-8 text-center shadow-soft sm:p-12">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#7f9279]/40 bg-[#7f9279]/10">
            <CheckCircle2 className="h-7 w-7 text-[#4e6556]" />
          </span>
          <Badge variant="success" className="mt-5">
            Already purchased
          </Badge>
          <h1 className="mt-4 font-serif text-[2.2rem] leading-tight text-ink">
            {template.title} is already yours.
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm font-light leading-relaxed text-stone">
            Your invitation is unlocked. Download the final files or share the personal link with
            your guests — no need to purchase it twice.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Button variant="primary" size="lg" onClick={() => downloadInvitation(template)} icon={<Download className="h-4 w-4" />}>
              Download invitation
            </Button>
            <Link href="/dashboard/invitations" className={buttonClasses({ variant: "outline", size: "lg" })}>
              My Invitations
            </Link>
          </div>
          <Link
            href={`/invitation/${template.id}`}
            className="mt-5 inline-flex items-center gap-1.5 text-[0.6rem] uppercase tracking-[0.14em] text-gold-deep"
          >
            View the full preview <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </section>
    );
  }

  const updateBilling = (key: keyof typeof billing, value: string) => {
    setBilling((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  const formatCardNumber = (value: string) =>
    value
      .replace(/\D/g, "")
      .slice(0, 16)
      .replace(/(.{4})/g, "$1 ")
      .trim();

  const updateCard = (key: keyof typeof card, value: string) => {
    setCard((current) => ({
      ...current,
      [key]:
        key === "number"
          ? formatCardNumber(value)
          : key === "expiry"
            ? value
                .replace(/\D/g, "")
                .slice(0, 4)
                .replace(/^(.{2})(.+)/, "$1 / $2")
            : key === "cvc"
              ? value.replace(/\D/g, "").slice(0, 4)
              : value,
    }));
    setErrors((current) => ({ ...current, [`card_${key}`]: "" }));
  };

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      toast("Enter a discount code", "Try ART10 or LOVE20 for this demo.", "error");
      return;
    }
    const offers: Record<string, { type: "percent" | "fixed"; value: number }> = {
      ART10: { type: "percent", value: 10 },
      LOVE20: { type: "percent", value: 20 },
      WELCOME5: { type: "fixed", value: 5 },
    };
    const offer = offers[code];
    if (!offer) {
      setCoupon(null);
      toast("That code isn't valid", "It may have expired. Try ART10 or LOVE20.", "error");
      return;
    }
    const amount =
      offer.type === "percent" ? Math.round(subtotal * (offer.value / 100) * 100) / 100 : offer.value;
    setCoupon({ code, amount });
    setCouponInput(code);
    toast("Discount applied", `${code} has been added to your order.`);
  };

  const validate = () => {
    const next: Errors = {};
    if (!billing.firstName.trim()) next.firstName = "Required";
    if (!billing.lastName.trim()) next.lastName = "Required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(billing.email)) next.email = "Enter a valid email";
    if (!billing.address.trim()) next.address = "Required";
    if (!billing.city.trim()) next.city = "Required";
    if (method === "Card") {
      if (card.number.replace(/\s/g, "").length < 15) next.card_number = "Enter a valid card number";
      if (!/^\d{2} \/ \d{2}$/.test(card.expiry)) next.card_expiry = "MM / YY";
      if (card.cvc.length < 3) next.card_cvc = "3–4 digits";
      if (!card.name.trim()) next.card_name = "Name on card";
    }
    if (!terms) next.terms = "Please accept the terms to complete your purchase.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const complete = (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) {
      toast("A few details need attention", "Please check the highlighted fields.", "error");
      return;
    }
    setProcessing(true);
    setDeclined(false);
    window.setTimeout(() => {
      const digits = card.number.replace(/\s/g, "");
      const fail = method === "Card" && digits.endsWith("0002");
      if (fail) {
        setProcessing(false);
        setDeclined(true);
        toast("Payment declined", "Your card was declined. Try the test card 4242 4242 4242 4242.", "error");
        return;
      }
      const order = completePurchase({
        template,
        amount: total,
        plan: "premium",
        method,
        email: billing.email,
        customer: `${billing.firstName} ${billing.lastName}`.trim(),
        addon,
      });
      setProcessing(false);
      setSuccess({ orderId: order.id, amount: total });
      toast("Purchase complete", "Your invitation is now unlocked.");
      window.setTimeout(() => {
        router.push("/dashboard/invitations");
      }, 3800);
    }, 1600);
  };

  return (
    <>
      <section className="border-b border-ink/10 bg-paper/50">
        <div className="container-lux py-9 sm:py-11">
          <nav className="flex items-center gap-2 text-[0.58rem] uppercase tracking-[0.15em] text-mist">
            <Link href="/gallery" className="transition hover:text-ink">
              Gallery
            </Link>
            <span>/</span>
            <span className="text-ink">Checkout</span>
          </nav>
          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-gold">Secure checkout</p>
              <h1 className="mt-2 font-serif text-[2.4rem] leading-none text-ink sm:text-[3rem]">
                One last beautiful step.
              </h1>
              <p className="mt-2 text-[0.82rem] font-light text-stone">
                Your customisation is saved. Complete your purchase to unlock the final files.
              </p>
            </div>
            <div className="flex items-center gap-3 text-[0.55rem] uppercase tracking-[0.14em] text-mist">
              <span className="flex items-center gap-1.5 text-ink">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[0.5rem] text-ivory">1</span>
                Design
              </span>
              <span className="h-px w-5 bg-ink/20" />
              <span className="flex items-center gap-1.5 text-ink">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[0.5rem] text-ivory">2</span>
                Details
              </span>
              <span className="h-px w-5 bg-ink/20" />
              <span className="flex items-center gap-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-ink/25 text-[0.5rem]">3</span>
                Unlock
              </span>
            </div>
          </div>
        </div>
      </section>

      <form onSubmit={complete} id="checkout-form" className="container-lux py-10 sm:py-14" noValidate>
        <div className="grid gap-10 lg:grid-cols-[1fr_400px] lg:gap-14">
          <div className="order-2 space-y-8 lg:order-1">
            <section>
              <div className="mb-5 flex items-center gap-3 border-b border-ink/10 pb-4">
                <span className="flex h-7 w-7 items-center justify-center border border-gold/30 text-[0.62rem] text-gold-deep">
                  01
                </span>
                <div>
                  <h2 className="font-serif text-xl leading-tight text-ink">Billing information</h2>
                  <p className="text-[0.62rem] font-light text-mist">Where we send your receipt and files.</p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="First name" htmlFor="first-name" error={errors.firstName}>
                  <input
                    id="first-name"
                    value={billing.firstName}
                    onChange={(event) => updateBilling("firstName", event.target.value)}
                    className="input-lux h-11"
                    autoComplete="given-name"
                  />
                </Field>
                <Field label="Last name" htmlFor="last-name" error={errors.lastName}>
                  <input
                    id="last-name"
                    value={billing.lastName}
                    onChange={(event) => updateBilling("lastName", event.target.value)}
                    className="input-lux h-11"
                    autoComplete="family-name"
                  />
                </Field>
                <Field label="Email address" htmlFor="billing-email" error={errors.email}>
                  <input
                    id="billing-email"
                    type="email"
                    value={billing.email}
                    onChange={(event) => updateBilling("email", event.target.value)}
                    className="input-lux h-11"
                    autoComplete="email"
                  />
                </Field>
                <Field label="Phone" htmlFor="billing-phone" optional>
                  <input
                    id="billing-phone"
                    value={billing.phone}
                    onChange={(event) => updateBilling("phone", event.target.value)}
                    className="input-lux h-11"
                    autoComplete="tel"
                  />
                </Field>
                <Field label="Address" htmlFor="billing-address" error={errors.address} className="sm:col-span-2">
                  <input
                    id="billing-address"
                    value={billing.address}
                    onChange={(event) => updateBilling("address", event.target.value)}
                    placeholder="Street address"
                    className="input-lux h-11"
                    autoComplete="street-address"
                  />
                </Field>
                <Field label="City" htmlFor="billing-city" error={errors.city}>
                  <input
                    id="billing-city"
                    value={billing.city}
                    onChange={(event) => updateBilling("city", event.target.value)}
                    className="input-lux h-11"
                    autoComplete="address-level2"
                  />
                </Field>
                <Field label="Country" htmlFor="billing-country">
                  <select
                    id="billing-country"
                    value={billing.country}
                    onChange={(event) => updateBilling("country", event.target.value)}
                    className="input-lux h-11 appearance-none"
                  >
                    {countries.map((country) => (
                      <option key={country}>{country}</option>
                    ))}
                  </select>
                </Field>
              </div>
            </section>

            <section>
              <div className="mb-5 flex items-center gap-3 border-b border-ink/10 pb-4">
                <span className="flex h-7 w-7 items-center justify-center border border-gold/30 text-[0.62rem] text-gold-deep">
                  02
                </span>
                <div>
                  <h2 className="font-serif text-xl leading-tight text-ink">Payment method</h2>
                  <p className="text-[0.62rem] font-light text-mist">This is a frontend demo — no real payment is taken.</p>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                {[
                  { id: "Card" as const, label: "Card", icon: CreditCard },
                  { id: "PayPal" as const, label: "PayPal", icon: Wallet },
                  { id: "Apple Pay" as const, label: "Apple Pay", icon: Sparkles },
                ].map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      setMethod(option.id);
                      setDeclined(false);
                    }}
                    className={`flex items-center justify-between gap-2 border px-4 py-3 text-left transition ${
                      method === option.id
                        ? "border-gold bg-gold/[0.06]"
                        : "border-ink/15 hover:border-ink/30"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <option.icon className={`h-4 w-4 ${method === option.id ? "text-gold-deep" : "text-stone"}`} />
                      <span className="text-[0.7rem] uppercase tracking-[0.1em] text-ink">{option.label}</span>
                    </span>
                    <span
                      className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border ${
                        method === option.id ? "border-gold" : "border-ink/25"
                      }`}
                    >
                      {method === option.id && <span className="h-2 w-2 rounded-full bg-gold" />}
                    </span>
                  </button>
                ))}
              </div>

              {method === "Card" && (
                <div className="mt-5 border border-ink/10 bg-white/35 p-4 sm:p-5">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.14em] text-stone">
                      <Lock className="h-3 w-3 text-[#5e775f]" /> Encrypted demo checkout
                    </p>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setCard({ number: "4242 4242 4242 4242", expiry: "12 / 29", cvc: "123", name: `${billing.firstName} ${billing.lastName}`.trim() });
                          setErrors({});
                          toast("Test card filled", "This card will simulate a successful purchase.", "info");
                        }}
                        className="border border-ink/15 px-2 py-1 text-[0.52rem] uppercase tracking-[0.1em] text-stone transition hover:border-gold hover:text-gold-deep"
                      >
                        Use success card
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCard({ number: "4000 0000 0000 0002", expiry: "12 / 29", cvc: "123", name: `${billing.firstName} ${billing.lastName}`.trim() });
                          setErrors({});
                          toast("Decline card filled", "Completing the order will simulate a failed payment.", "info");
                        }}
                        className="border border-ink/15 px-2 py-1 text-[0.52rem] uppercase tracking-[0.1em] text-stone transition hover:border-gold hover:text-gold-deep"
                      >
                        Use decline card
                      </button>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <Field label="Card number" htmlFor="card-number" error={errors.card_number}>
                      <div className="relative">
                        <CreditCard className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" />
                        <input
                          id="card-number"
                          value={card.number}
                          onChange={(event) => updateCard("number", event.target.value)}
                          placeholder="1234 5678 9012 3456"
                          inputMode="numeric"
                          autoComplete="cc-number"
                          className="input-lux h-11 pl-10 tabular-nums"
                        />
                      </div>
                    </Field>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <Field label="Expiry" htmlFor="card-expiry" error={errors.card_expiry}>
                        <input
                          id="card-expiry"
                          value={card.expiry}
                          onChange={(event) => updateCard("expiry", event.target.value)}
                          placeholder="MM / YY"
                          inputMode="numeric"
                          autoComplete="cc-exp"
                          className="input-lux h-11 tabular-nums"
                        />
                      </Field>
                      <Field label="CVC" htmlFor="card-cvc" error={errors.card_cvc}>
                        <input
                          id="card-cvc"
                          value={card.cvc}
                          onChange={(event) => updateCard("cvc", event.target.value)}
                          placeholder="123"
                          inputMode="numeric"
                          autoComplete="cc-csc"
                          className="input-lux h-11 tabular-nums"
                        />
                      </Field>
                      <Field label="Name on card" htmlFor="card-name" error={errors.card_name}>
                        <input
                          id="card-name"
                          value={card.name}
                          onChange={(event) => updateCard("name", event.target.value)}
                          placeholder="Amara Khan"
                          autoComplete="cc-name"
                          className="input-lux h-11"
                        />
                      </Field>
                    </div>
                  </div>
                  <p className="mt-3 text-[0.62rem] font-light text-mist">
                    Demo tip: any card details work. A number ending in <span className="text-stone">0002</span> simulates a decline.
                  </p>
                </div>
              )}

              {method === "PayPal" && (
                <div className="mt-5 border border-ink/10 bg-white/35 p-6 text-center">
                  <Wallet className="mx-auto h-6 w-6 text-[#1c4a86]" strokeWidth={1.3} />
                  <p className="mt-3 font-serif text-lg">Continue securely with PayPal</p>
                  <p className="mx-auto mt-1 max-w-sm text-[0.75rem] font-light leading-relaxed text-stone">
                    You will be redirected to a mock PayPal confirmation. Completing it will unlock your invitation.
                  </p>
                </div>
              )}

              {method === "Apple Pay" && (
                <div className="mt-5 border border-ink/10 bg-white/35 p-6 text-center">
                  <span className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-ink font-serif text-sm text-ivory">Pay</span>
                  <p className="mt-3 font-serif text-lg">Pay with Apple Pay</p>
                  <p className="mx-auto mt-1 max-w-sm text-[0.75rem] font-light leading-relaxed text-stone">
                    A mock Apple Pay sheet appears at checkout. No real transaction will take place.
                  </p>
                </div>
              )}

              {declined && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 flex items-start gap-3 border border-[#9b3f33]/30 bg-[#9b3f33]/[0.05] p-3.5"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#9b3f33]" />
                  <div>
                    <p className="text-[0.72rem] font-normal text-[#71201f]">Your card was declined.</p>
                    <p className="mt-0.5 text-[0.68rem] font-light text-stone">
                      Try a different card or use the success test card above. Nothing has been charged.
                    </p>
                  </div>
                </motion.div>
              )}
            </section>

            <section>
              <div className="mb-5 flex items-center gap-3 border-b border-ink/10 pb-4">
                <span className="flex h-7 w-7 items-center justify-center border border-gold/30 text-[0.62rem] text-gold-deep">
                  03
                </span>
                <div>
                  <h2 className="font-serif text-xl leading-tight text-ink">Finishing touches</h2>
                  <p className="text-[0.62rem] font-light text-mist">Optional studio care for your invitation.</p>
                </div>
              </div>
              <label className={`flex cursor-pointer items-start gap-3 border p-4 transition ${addon ? "border-gold bg-gold/[0.05]" : "border-ink/12"}`}>
                <input
                  type="checkbox"
                  checked={addon}
                  onChange={(event) => setAddon(event.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 appearance-none border border-ink/25 bg-white checked:border-gold checked:bg-gold"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-serif text-lg leading-tight">Add a personal studio review</p>
                    <span className="font-serif text-lg">+{formatCurrency(49)}</span>
                  </div>
                  <p className="mt-1 text-[0.72rem] font-light leading-relaxed text-stone">
                    A designer reviews your wording, spacing and colour balance, and returns a refined
                    version within 48 hours.
                  </p>
                </div>
              </label>
              <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-[0.72rem] font-light leading-relaxed text-stone">
                <input
                  type="checkbox"
                  checked={terms}
                  onChange={(event) => {
                    setTerms(event.target.checked);
                    setErrors((current) => ({ ...current, terms: "" }));
                  }}
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 appearance-none border border-ink/25 bg-white checked:border-gold checked:bg-gold"
                />
                <span>
                  I agree to the{" "}
                  <Link href="/terms" className="text-gold-deep underline decoration-gold/30 underline-offset-2">
                    Terms
                  </Link>
                  ,{" "}
                  <Link href="/privacy" className="text-gold-deep underline decoration-gold/30 underline-offset-2">
                    Privacy Policy
                  </Link>{" "}
                  and understand this is a frontend demonstration with no real payment.
                </span>
              </label>
              {errors.terms && <p className="mt-1 text-[0.7rem] text-[#9b3f33]">{errors.terms}</p>}
            </section>

            <div className="lg:hidden">
              <Button type="submit" variant="gold" size="lg" className="w-full" loading={processing}>
                Complete purchase — {formatCurrency(total, 2)} <Lock className="h-3.5 w-3.5" />
              </Button>
              <p className="mt-2 text-center text-[0.6rem] font-light text-mist">
                Secure mock checkout · No real charge
              </p>
            </div>
          </div>

          <aside className="order-1 lg:order-2">
            <div className="lg:sticky lg:top-28">
              <div className="border border-ink/12 bg-paper p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <p className="eyebrow text-gold">Order summary</p>
                  <Badge variant="outline">Digital</Badge>
                </div>

                <div className="mt-5 flex gap-4">
                  <div className="w-[86px] shrink-0 overflow-hidden border border-ink/10">
                    {canvas && <TemplateArt template={template} />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.55rem] uppercase tracking-[0.14em] text-mist">{template.category}</p>
                    <p className="mt-1 font-serif text-xl leading-tight text-ink">{template.title}</p>
                    <p className="mt-1 text-[0.68rem] font-light text-stone">
                      {template.content.bride} & {template.content.groom}
                    </p>
                    <Link
                      href={`/editor/${template.id}${searchParams.get("draft") ? `?draft=${searchParams.get("draft")}` : ""}`}
                      className="mt-2 inline-flex items-center gap-1 text-[0.55rem] uppercase tracking-[0.12em] text-gold-deep"
                    >
                      Continue editing <ArrowRight className="h-2.5 w-2.5" />
                    </Link>
                  </div>
                </div>

                <div className="mt-5 border-t border-ink/10 pt-4">
                  <div className="flex justify-between text-[0.78rem] font-light text-stone">
                    <span>Invitation</span>
                    <span>{formatCurrency(subtotal, 2)}</span>
                  </div>
                  {addon && (
                    <div className="mt-2 flex justify-between text-[0.78rem] font-light text-stone">
                      <span>Studio review</span>
                      <span>{formatCurrency(addonPrice, 2)}</span>
                    </div>
                  )}
                  {coupon && (
                    <div className="mt-2 flex justify-between text-[0.78rem] font-light text-[#4e6556]">
                      <span>Discount · {coupon.code}</span>
                      <span>−{formatCurrency(discount, 2)}</span>
                    </div>
                  )}
                  <div className="mt-2 flex justify-between text-[0.78rem] font-light text-stone">
                    <span>Tax</span>
                    <span>Included</span>
                  </div>
                </div>

                <div className="mt-3 border-t border-ink/10 pt-4">
                  <label className="mb-1.5 block text-[0.55rem] uppercase tracking-[0.14em] text-mist" htmlFor="coupon">
                    Discount code
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mist" />
                      <input
                        id="coupon"
                        value={couponInput}
                        onChange={(event) => setCouponInput(event.target.value.toUpperCase())}
                        placeholder="ART10"
                        className="h-9 w-full border border-ink/15 bg-white/60 pl-9 pr-2 text-[0.7rem] uppercase tracking-wide text-ink focus:border-gold focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={applyCoupon}
                      className="h-9 border border-ink/15 bg-white/50 px-3 text-[0.55rem] uppercase tracking-[0.12em] text-stone transition hover:border-gold hover:text-gold-deep"
                    >
                      Apply
                    </button>
                  </div>
                  {coupon && (
                    <p className="mt-1.5 flex items-center gap-1 text-[0.6rem] text-[#4e6556]">
                      <Check className="h-3 w-3" /> Code applied — {formatCurrency(discount, 2)} off.
                    </p>
                  )}
                  <p className="mt-1.5 text-[0.56rem] font-light text-mist">Try ART10, LOVE20 or WELCOME5.</p>
                </div>

                <div className="mt-4 flex items-end justify-between border-t border-ink/15 pt-4">
                  <div>
                    <p className="text-[0.55rem] uppercase tracking-[0.14em] text-mist">Total</p>
                    <p className="text-[0.6rem] font-light text-mist">One-time payment</p>
                  </div>
                  <p className="font-serif text-[2.2rem] leading-none text-ink">{formatCurrency(total, 2)}</p>
                </div>

                <Button
                  type="submit"
                  variant="gold"
                  size="lg"
                  className="mt-5 hidden w-full lg:flex"
                  loading={processing}
                  icon={<Lock className="h-3.5 w-3.5" />}
                >
                  Complete purchase
                </Button>

                <div className="mt-4 space-y-2 text-[0.58rem] font-light text-mist">
                  <p className="flex items-center gap-2">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#5e775f]" /> Secure mock checkout · No real charge
                  </p>
                  <p className="flex items-center gap-2">
                    <Download className="h-3.5 w-3.5 text-gold" /> Instant download after purchase
                  </p>
                  <p className="flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 text-gold" /> Watermark removed · Editable forever
                  </p>
                </div>
              </div>

              <div className="mt-4 border border-ink/10 bg-white/30 p-4">
                <p className="text-[0.55rem] uppercase tracking-[0.16em] text-mist">A note on the demo</p>
                <p className="mt-1.5 text-[0.68rem] font-light leading-relaxed text-stone">
                  This checkout is a realistic frontend simulation. Use the success card to see the
                  invitation unlock in My Invitations, or the decline card to test the error state.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </form>

      <Modal
        open={Boolean(success)}
        onClose={() => undefined}
        hideClose
        size="md"
        dark
        className="bg-[#15251d]"
      >
        {success && (
          <div className="px-6 py-10 text-center sm:px-10">
            <motion.span
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 18 }}
              className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-gold/30 bg-gold/10"
            >
              <CheckCircle2 className="h-9 w-9 text-gold-light" strokeWidth={1.1} />
            </motion.span>
            <p className="eyebrow mt-6 text-gold-light">Purchase complete</p>
            <h2 className="mt-3 font-serif text-[2.2rem] leading-tight text-ivory">
              Your invitation is unlocked.
            </h2>
            <p className="mx-auto mt-3 max-w-sm text-[0.82rem] font-light leading-relaxed text-ivory/45">
              {template.title} is now yours. The watermark has been removed, downloads are enabled and
              you can return to edit it forever.
            </p>
            <div className="mx-auto mt-6 max-w-xs border border-white/10 bg-white/[0.03] p-4 text-left">
              <div className="flex justify-between text-[0.65rem] font-light text-ivory/40">
                <span>Order</span>
                <span className="text-ivory/70">{success.orderId}</span>
              </div>
              <div className="mt-2 flex justify-between text-[0.65rem] font-light text-ivory/40">
                <span>Total paid</span>
                <span className="text-ivory/70">{formatCurrency(success.amount, 2)}</span>
              </div>
              <div className="mt-2 flex justify-between text-[0.65rem] font-light text-ivory/40">
                <span>Status</span>
                <span className="text-[#b7c9b5]">Paid</span>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-2">
              <Link href="/dashboard/invitations" className={buttonClasses({ variant: "light", size: "md", className: "w-full" })}>
                View My Invitations <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <p className="text-[0.58rem] uppercase tracking-[0.16em] text-ivory/30">
                Taking you to your invitations…
              </p>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
