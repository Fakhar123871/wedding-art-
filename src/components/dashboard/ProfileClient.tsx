"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  ArrowRight,
  Camera,
  Check,
  Crown,
  KeyRound,
  LogOut,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { formatDate, initials } from "@/lib/utils";
import { Field } from "@/components/ui/Field";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";

export function ProfileClient() {
  const { user, purchases, drafts, updateProfile, resetDemo, toast } = useStore();
  const [fullName, setFullName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [password, setPassword] = useState({ current: "", next: "", confirm: "" });
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [preferences, setPreferences] = useState({
    orderEmails: true,
    studioLetters: true,
    designSuggestions: false,
  });
  const [resetOpen, setResetOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!user) return null;

  const saveProfile = (event: React.FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (fullName.trim().length < 2) next.fullName = "Please share your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    window.setTimeout(() => {
      updateProfile({ name: fullName.trim(), email, phone });
      setSaving(false);
      toast("Profile updated", "Your details have been saved to this device.");
    }, 600);
  };

  const savePassword = (event: React.FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!password.current) next.current = "Enter your current password.";
    if (password.next.length < 8) next.next = "Use at least 8 characters.";
    if (password.confirm !== password.next) next.confirm = "Passwords don't match.";
    setPasswordErrors(next);
    if (Object.keys(next).length) return;
    setPasswordSaving(true);
    window.setTimeout(() => {
      setPasswordSaving(false);
      setPassword({ current: "", next: "", confirm: "" });
      toast("Password updated", "Your mock password has been changed.");
    }, 700);
  };

  const uploadAvatar = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast("Please choose an image", "JPG, PNG or WebP work best.", "error");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast("That photo is a little large", "Please use an image under 2MB.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateProfile({ avatar: String(reader.result) });
      toast("Profile photo updated");
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  return (
    <div className="mx-auto max-w-[1220px]">
      <div className="flex flex-col gap-4 border-b border-ink/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-gold">Your details</p>
          <h2 className="mt-1 font-serif text-[2rem] leading-tight text-ink sm:text-[2.4rem]">
            A few things about you.
          </h2>
          <p className="mt-2 max-w-lg text-[0.8rem] font-light leading-relaxed text-stone">
            Keep your studio details current so invitations and receipts always find you.
          </p>
        </div>
        <Badge variant="gold">
          <Crown className="h-2.5 w-2.5" /> {user.plan === "premium" ? "Premium studio" : "Free studio"}
        </Badge>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.45fr_1fr]">
        <div className="space-y-6">
          <section className="border border-ink/10 bg-ivory p-5 sm:p-7">
            <div className="flex flex-col gap-5 border-b border-ink/10 pb-5 sm:flex-row sm:items-center">
              <div className="relative">
                <div
                  className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-gold/30 bg-cream bg-cover bg-center font-serif text-xl text-gold-deep"
                  style={user.avatar ? { backgroundImage: `url(${user.avatar})` } : undefined}
                >
                  {!user.avatar && initials(user.name)}
                </div>
                <button
                  onClick={() => fileRef.current?.click()}
                  aria-label="Upload profile photo"
                  className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border border-ink/15 bg-ivory text-stone shadow-sm transition hover:text-gold-deep"
                >
                  <Camera className="h-3 w-3" />
                </button>
                <input ref={fileRef} type="file" accept="image/*" onChange={uploadAvatar} className="hidden" />
              </div>
              <div>
                <p className="font-serif text-[1.4rem] leading-tight">{user.name}</p>
                <p className="mt-0.5 text-[0.7rem] font-light text-mist">
                  Member since {formatDate(user.joined, { month: "long", year: "numeric" })}
                </p>
                <button onClick={() => fileRef.current?.click()} className="mt-2 text-[0.58rem] uppercase tracking-[0.12em] text-gold-deep">
                  Change photo
                </button>
              </div>
            </div>

            <form onSubmit={saveProfile} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" htmlFor="profile-name" error={errors.fullName}>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mist" />
                    <input
                      id="profile-name"
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      className="input-lux h-11 pl-10"
                    />
                  </div>
                </Field>
                <Field label="Email address" htmlFor="profile-email" error={errors.email}>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mist" />
                    <input
                      id="profile-email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="input-lux h-11 pl-10"
                    />
                  </div>
                </Field>
                <Field label="Phone" htmlFor="profile-phone" optional>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mist" />
                    <input
                      id="profile-phone"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      className="input-lux h-11 pl-10"
                    />
                  </div>
                </Field>
                <Field label="Location" htmlFor="profile-location" optional>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mist" />
                    <input
                      id="profile-location"
                      defaultValue="San Francisco, CA"
                      className="input-lux h-11 pl-10"
                    />
                  </div>
                </Field>
              </div>
              <div className="flex justify-end">
                <Button type="submit" variant="primary" loading={saving} icon={<Check className="h-3.5 w-3.5" />}>
                  Update profile
                </Button>
              </div>
            </form>
          </section>

          <section className="border border-ink/10 bg-ivory p-5 sm:p-7">
            <div className="mb-5 flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center border border-gold/25 text-gold-deep">
                <KeyRound className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-serif text-xl leading-tight">Change password</h3>
                <p className="text-[0.62rem] font-light text-mist">Use at least 8 characters. Mock validation only.</p>
              </div>
            </div>
            <form onSubmit={savePassword} className="space-y-4">
              <Field label="Current password" htmlFor="current-password" error={passwordErrors.current}>
                <input
                  id="current-password"
                  type="password"
                  value={password.current}
                  onChange={(event) => setPassword((current) => ({ ...current, current: event.target.value }))}
                  className="input-lux h-11"
                  autoComplete="current-password"
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="New password" htmlFor="new-password" error={passwordErrors.next}>
                  <input
                    id="new-password"
                    type="password"
                    value={password.next}
                    onChange={(event) => setPassword((current) => ({ ...current, next: event.target.value }))}
                    className="input-lux h-11"
                    autoComplete="new-password"
                  />
                </Field>
                <Field label="Confirm new password" htmlFor="confirm-password" error={passwordErrors.confirm}>
                  <input
                    id="confirm-password"
                    type="password"
                    value={password.confirm}
                    onChange={(event) => setPassword((current) => ({ ...current, confirm: event.target.value }))}
                    className="input-lux h-11"
                    autoComplete="new-password"
                  />
                </Field>
              </div>
              <div className="flex justify-end">
                <Button type="submit" variant="outline" loading={passwordSaving}>
                  Update password
                </Button>
              </div>
            </form>
          </section>

          <section className="border border-ink/10 bg-ivory p-5 sm:p-7">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center border border-gold/25 text-gold-deep">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-serif text-xl leading-tight">Account settings</h3>
                <p className="text-[0.62rem] font-light text-mist">Choose what reaches your inbox.</p>
              </div>
            </div>
            <div className="divide-y divide-ink/10">
              {[
                {
                  key: "orderEmails" as const,
                  title: "Order and download emails",
                  description: "Receipts, secure download links and purchase updates.",
                },
                {
                  key: "studioLetters" as const,
                  title: "The studio letter",
                  description: "Occasional new designs and early access to collections.",
                },
                {
                  key: "designSuggestions" as const,
                  title: "Personalised design suggestions",
                  description: "Designs matched to the celebrations you have saved.",
                },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-5 py-3.5">
                  <div>
                    <p className="text-[0.76rem] text-ink">{item.title}</p>
                    <p className="mt-0.5 text-[0.64rem] font-light text-mist">{item.description}</p>
                  </div>
                  <button
                    role="switch"
                    aria-checked={preferences[item.key]}
                    aria-label={item.title}
                    onClick={() => setPreferences((current) => ({ ...current, [item.key]: !current[item.key] }))}
                    className={`relative h-5 w-9 shrink-0 rounded-full transition ${preferences[item.key] ? "bg-gold" : "bg-ink/15"}`}
                  >
                    <span
                      className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${
                        preferences[item.key] ? "left-[18px]" : "left-0.5"
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-end">
              <Button variant="outline" size="sm" onClick={() => toast("Preferences saved", "Your inbox settings have been updated.")}>
                Save preferences
              </Button>
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="relative overflow-hidden border border-gold/25 bg-[#182a21] p-5 text-ivory sm:p-6">
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full border border-gold/15" />
            <Crown className="h-4 w-4 text-gold-light" />
            <p className="mt-3 text-[0.52rem] uppercase tracking-[0.16em] text-ivory/35">Your studio plan</p>
            <p className="mt-1 font-serif text-2xl">{user.plan === "premium" ? "Premium invitation access" : "Free preview access"}</p>
            <p className="mt-2 text-[0.7rem] font-light leading-relaxed text-ivory/45">
              No subscription. You pay only for the invitations you choose to unlock.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
              <div>
                <p className="font-serif text-xl">{purchases.length}</p>
                <p className="text-[0.5rem] uppercase tracking-[0.12em] text-ivory/35">Unlocked</p>
              </div>
              <div>
                <p className="font-serif text-xl">{drafts.length}</p>
                <p className="text-[0.5rem] uppercase tracking-[0.12em] text-ivory/35">Drafts</p>
              </div>
            </div>
            <Link href="/pricing" className={buttonClasses({ variant: "light", size: "sm", className: "mt-4 w-full" })}>
              View pricing <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="border border-ink/10 bg-ivory p-5">
            <p className="eyebrow text-gold">Security</p>
            <div className="mt-3 flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#5e775f]" />
              <div>
                <p className="text-[0.72rem] text-ink">Demo account</p>
                <p className="mt-0.5 text-[0.64rem] font-light leading-relaxed text-mist">
                  Authentication is simulated in the browser. No credentials leave this device.
                </p>
              </div>
            </div>
            <button
              onClick={() => toast("Signed out everywhere", "All mock sessions have been cleared.", "info")}
              className="mt-4 flex w-full items-center justify-center gap-2 border border-ink/15 py-2.5 text-[0.58rem] uppercase tracking-[0.12em] text-stone transition hover:border-ink/30 hover:text-ink"
            >
              <LogOut className="h-3 w-3" /> Sign out all devices
            </button>
          </div>

          <div className="border border-ink/10 bg-ivory p-5">
            <p className="eyebrow text-gold">Studio access</p>
            <p className="mt-2 text-[0.68rem] font-light leading-relaxed text-stone">
              Peek behind the curtain at the admin dashboard used by the InvitationArts studio.
            </p>
            <Link href="/admin" className="mt-3 flex items-center justify-between border border-ink/10 px-3 py-2.5 text-[0.65rem] text-stone transition hover:border-gold/40 hover:text-ink">
              Open admin studio <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="border border-[#9b3f33]/25 bg-[#9b3f33]/[0.03] p-5">
            <p className="text-[0.58rem] uppercase tracking-[0.14em] text-[#71201f]">Demo controls</p>
            <p className="mt-2 text-[0.66rem] font-light leading-relaxed text-stone">
              Reset the demo to its original state — purchases, drafts and profile.
            </p>
            <button
              onClick={() => setResetOpen(true)}
              className="mt-3 flex items-center gap-2 border border-[#9b3f33]/30 px-3 py-2 text-[0.56rem] uppercase tracking-[0.12em] text-[#71201f] transition hover:bg-[#9b3f33]/10"
            >
              <RotateCcw className="h-3 w-3" /> Reset demo data
            </button>
          </div>
        </aside>
      </div>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        eyebrow="Demo controls"
        title="Reset the studio?"
        description="All demo drafts, purchases, orders and profile changes will return to their original state."
        size="sm"
        footer={
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setResetOpen(false)}>
              Keep my changes
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              onClick={() => {
                resetDemo();
                setFullName("Amara Khan");
                setEmail("amara.khan@example.com");
                setPhone("+1 (415) 555-0148");
                setResetOpen(false);
                toast("Demo reset", "The studio is back to its original state.", "info");
              }}
            >
              Reset everything
            </Button>
          </div>
        }
      >
        <div className="p-6 text-center">
          <RotateCcw className="mx-auto h-8 w-8 text-gold-deep" strokeWidth={1.2} />
          <p className="mt-3 text-sm font-light text-stone">
            This cannot be undone, but you can always start a new draft.
          </p>
        </div>
      </Modal>
    </div>
  );
}
