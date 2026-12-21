"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles, User } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function SignupPage() {
  const router = useRouter();
  const { signup, login, toast } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [terms, setTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirm?: string;
    terms?: string;
  }>({});
  const [loading, setLoading] = useState(false);

  const strength = (() => {
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) || /[^a-zA-Z0-9]/.test(password)) score += 1;
    if (/\d/.test(password) && password.length >= 10) score += 1;
    return score;
  })();

  const validate = () => {
    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = "Please share your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Please enter a valid email address.";
    if (password.length < 8) next.password = "Use at least 8 characters.";
    if (confirm !== password) next.confirm = "Passwords don't match yet.";
    if (!terms) next.terms = "Please accept the terms to continue.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;
    setLoading(true);
    window.setTimeout(() => {
      signup({ name: name.trim(), email: email.trim() });
      setLoading(false);
      toast("Your account is ready", "Welcome to InvitationArts — your first draft awaits.");
      router.push("/dashboard");
    }, 800);
  };

  const continueWithGoogle = () => {
    login({ email: "zara.ahmed@gmail.com", name: "Zara Ahmed", remember: true });
    toast("Account created with Google", "This is a frontend demo sign-up.", "info");
    router.push("/dashboard");
  };

  return (
    <AuthShell
      side="right"
      eyebrow="Create your account"
      title={
        <>
          Begin your
          <br />
          <span className="italic text-gold-deep">invitation story.</span>
        </>
      }
      description="Save drafts, preview every detail and keep your purchased invitations in one beautiful place."
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Full name" htmlFor="signup-name" error={errors.name}>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" />
            <input
              id="signup-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setErrors((current) => ({ ...current, name: undefined }));
              }}
              placeholder="Amara Khan"
              autoComplete="name"
              className={cn("input-lux h-12 pl-10", errors.name && "border-[#9b3f33]")}
            />
          </div>
        </Field>

        <Field label="Email address" htmlFor="signup-email" error={errors.email}>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" />
            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setErrors((current) => ({ ...current, email: undefined }));
              }}
              placeholder="you@example.com"
              autoComplete="email"
              className={cn("input-lux h-12 pl-10", errors.email && "border-[#9b3f33]")}
            />
          </div>
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" htmlFor="signup-password" error={errors.password}>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" />
              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setErrors((current) => ({ ...current, password: undefined }));
                }}
                placeholder="8+ characters"
                autoComplete="new-password"
                className={cn("input-lux h-12 pl-10 pr-9", errors.password && "border-[#9b3f33]")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-mist hover:text-ink"
              >
                {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
          </Field>
          <Field label="Confirm password" htmlFor="signup-confirm" error={errors.confirm}>
            <input
              id="signup-confirm"
              type={showPassword ? "text" : "password"}
              value={confirm}
              onChange={(event) => {
                setConfirm(event.target.value);
                setErrors((current) => ({ ...current, confirm: undefined }));
              }}
              placeholder="Repeat password"
              autoComplete="new-password"
              className={cn("input-lux h-12", errors.confirm && "border-[#9b3f33]")}
            />
          </Field>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex flex-1 gap-1">
            {[0, 1, 2].map((index) => (
              <span
                key={index}
                className={cn(
                  "h-[3px] flex-1 transition-colors",
                  index < strength ? "bg-gold" : "bg-ink/10",
                )}
              />
            ))}
          </div>
          <span className="w-24 text-right text-[0.58rem] uppercase tracking-[0.12em] text-mist">
            {strength === 0 ? "Add a password" : strength === 1 ? "Good" : strength === 2 ? "Strong" : "Beautiful"}
          </span>
        </div>

        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-[0.72rem] font-light leading-relaxed text-stone">
            <input
              type="checkbox"
              checked={terms}
              onChange={(event) => {
                setTerms(event.target.checked);
                setErrors((current) => ({ ...current, terms: undefined }));
              }}
              className="mt-0.5 h-3.5 w-3.5 shrink-0 appearance-none border border-ink/25 bg-white checked:border-gold checked:bg-gold"
            />
            <span>
              I agree to the{" "}
              <Link href="/terms" className="text-gold-deep underline decoration-gold/30 underline-offset-2">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="text-gold-deep underline decoration-gold/30 underline-offset-2">
                Privacy Policy
              </Link>
              , and would love occasional studio letters.
            </span>
          </label>
          {errors.terms && <p className="mt-1 text-[0.7rem] text-[#9b3f33]">{errors.terms}</p>}
        </div>

        <Button type="submit" size="lg" className="w-full" loading={loading}>
          Create account <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-ink/10" />
        <span className="text-[0.55rem] uppercase tracking-[0.2em] text-mist">or</span>
        <span className="h-px flex-1 bg-ink/10" />
      </div>

      <button
        onClick={continueWithGoogle}
        className="flex h-12 w-full items-center justify-center gap-3 border border-ink/20 bg-white/40 text-[0.65rem] uppercase tracking-[0.14em] text-ink transition hover:border-ink/40 hover:bg-white"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4">
          <path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.4-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.9-1.75 2.98-4.33 2.98-7.36Z" />
          <path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.04.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.06v2.59A10 10 0 0 0 12 22Z" />
          <path fill="#FBBC05" d="M6.41 13.92a6 6 0 0 1 0-3.84V7.49H3.06a10 10 0 0 0 0 9.02l3.35-2.59Z" />
          <path fill="#EA4335" d="M12 6.04c1.47 0 2.79.5 3.83 1.5l2.87-2.87A10 10 0 0 0 3.06 7.5l3.35 2.58C7.2 7.8 9.4 6.04 12 6.04Z" />
        </svg>
        Continue with Google
      </button>

      <button
        onClick={() => {
          signup({ name: "Zara Ahmed", email: "zara.ahmed@example.com" });
          toast("Demo account created", "Welcome, Zara. Your studio is ready.");
          router.push("/dashboard");
        }}
        className="mt-3 flex w-full items-center justify-center gap-2 border border-dashed border-gold/40 bg-gold/[0.04] py-3 text-[0.6rem] uppercase tracking-[0.14em] text-gold-deep transition hover:bg-gold/[0.08]"
      >
        <Sparkles className="h-3 w-3" /> Create a demo account instantly
      </button>

      <p className="mt-6 text-center text-[0.78rem] font-light text-stone">
        Already have an account?{" "}
        <Link href="/login" className="text-gold-deep underline decoration-gold/30 underline-offset-4 hover:decoration-gold">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
