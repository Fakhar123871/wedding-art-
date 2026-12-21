"use client";

import { useState } from "react";
import { ArrowRight, Check, Mail, MapPin, Phone, Send } from "lucide-react";
import { useStore } from "@/lib/store";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { categories } from "@/data/categories";

export function ContactForm() {
  const { toast } = useStore();
  const [form, setForm] = useState({
    name: "",
    email: "",
    occasion: "Wedding",
    date: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) next.name = "Please share your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Enter a valid email.";
    if (form.message.trim().length < 10) next.message = "Tell us a little more (10+ characters).";
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      setSent(true);
      toast("Message received", "The studio will reply within one business day.");
    }, 900);
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center border border-gold/25 bg-ivory p-8 text-center shadow-soft sm:p-12">
        <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#7f9279]/40 bg-[#7f9279]/10">
          <Check className="h-6 w-6 text-[#4e6556]" />
        </span>
        <p className="eyebrow mt-6 text-gold">Message sent</p>
        <h2 className="mt-3 font-serif text-3xl text-ink">Thank you, {form.name.split(" ")[0]}.</h2>
        <p className="mx-auto mt-3 max-w-sm text-[0.84rem] font-light leading-relaxed text-stone">
          Your note is with the studio. We reply personally, usually within one business day. In this
          demo, nothing was actually sent.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Button variant="outline" onClick={() => setSent(false)}>
            Send another message
          </Button>
          <a href="/gallery" className="inline-flex h-10 items-center justify-center gap-2 bg-ink px-5 text-[0.63rem] uppercase tracking-[0.16em] text-ivory">
            Browse designs <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="border border-ink/10 bg-ivory p-6 sm:p-8" noValidate>
      <div className="mb-5 flex items-center gap-3 border-b border-ink/10 pb-4">
        <span className="flex h-9 w-9 items-center justify-center border border-gold/30 text-gold-deep">
          <Send className="h-4 w-4" />
        </span>
        <div>
          <h2 className="font-serif text-xl leading-tight">Write to the studio</h2>
          <p className="text-[0.62rem] font-light text-mist">We reply personally, within one business day.</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" htmlFor="contact-name" error={errors.name}>
          <input
            id="contact-name"
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            className="input-lux h-11"
            autoComplete="name"
          />
        </Field>
        <Field label="Email address" htmlFor="contact-email" error={errors.email}>
          <input
            id="contact-email"
            type="email"
            value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
            className="input-lux h-11"
            autoComplete="email"
          />
        </Field>
        <Field label="Occasion" htmlFor="contact-occasion">
          <select
            id="contact-occasion"
            value={form.occasion}
            onChange={(event) => setForm((current) => ({ ...current, occasion: event.target.value }))}
            className="input-lux h-11"
          >
            {categories.map((category) => (
              <option key={category.name}>{category.name}</option>
            ))}
            <option>Something else</option>
          </select>
        </Field>
        <Field label="Event date" htmlFor="contact-date" optional>
          <input
            id="contact-date"
            type="date"
            value={form.date}
            onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))}
            className="input-lux h-11"
          />
        </Field>
      </div>
      <div className="mt-4">
        <Field label="Tell us about your celebration" htmlFor="contact-message" error={errors.message}>
          <textarea
            id="contact-message"
            value={form.message}
            onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))}
            rows={5}
            placeholder="A little about the day, the people and the feeling you have in mind…"
            className="input-lux resize-y"
          />
        </Field>
      </div>
      <div className="mt-5 flex flex-col gap-3 border-t border-ink/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xs text-[0.6rem] font-light leading-relaxed text-mist">
          This is a frontend demo. Messages are validated and acknowledged locally — nothing leaves your browser.
        </p>
        <Button type="submit" variant="primary" size="lg" loading={loading} icon={<Send className="h-3.5 w-3.5" />}>
          Send message
        </Button>
      </div>
    </form>
  );
}

export function ContactDetails() {
  return (
    <div className="space-y-4">
      <div className="border border-ink/10 bg-ivory p-5">
        <p className="eyebrow text-gold">The studio</p>
        <div className="mt-4 space-y-4">
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" />
            <div>
              <p className="text-[0.58rem] uppercase tracking-[0.12em] text-mist">General & commissions</p>
              <p className="mt-1 text-[0.78rem] font-light text-ink">hello@invitationarts.com</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" />
            <div>
              <p className="text-[0.58rem] uppercase tracking-[0.12em] text-mist">Studio line</p>
              <p className="mt-1 text-[0.78rem] font-light text-ink">+1 (415) 555-0182</p>
              <p className="text-[0.62rem] font-light text-mist">Mon–Fri, 9am–5pm PT</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" />
            <div>
              <p className="text-[0.58rem] uppercase tracking-[0.12em] text-mist">Studios</p>
              <p className="mt-1 text-[0.78rem] font-light text-ink">San Francisco, California</p>
              <p className="text-[0.78rem] font-light text-ink">Gulberg, Lahore</p>
            </div>
          </div>
        </div>
      </div>
      <div className="border border-gold/25 bg-gold/[0.05] p-5">
        <p className="script-accent text-2xl text-gold-deep">Bespoke commissions</p>
        <p className="mt-1 text-[0.72rem] font-light leading-relaxed text-stone">
          Planning a multi-day celebration or a custom illustration? Tell us the shape of it and we will
          send our commission guide.
        </p>
        <a href="mailto:hello@invitationarts.com" className="mt-3 inline-flex items-center gap-1.5 text-[0.58rem] uppercase tracking-[0.14em] text-gold-deep">
          Email the studio <ArrowRight className="h-3 w-3" />
        </a>
      </div>
      <div className="border border-ink/10 bg-ivory p-5">
        <div className="flex items-center justify-between">
          <p className="text-[0.72rem] text-ink">Looking for a quick answer?</p>
          <a href="/faqs" className="text-[0.56rem] uppercase tracking-[0.12em] text-gold-deep">
            Read FAQs
          </a>
        </div>
        <p className="mt-1 text-[0.66rem] font-light leading-relaxed text-stone">
          Pricing, downloads, licences and the editor are all explained in the studio FAQs.
        </p>
      </div>
    </div>
  );
}
