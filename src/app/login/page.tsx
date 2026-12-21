"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const router = useRouter();
  const { login, user, toast } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);

  const validate = () => {
    const next: typeof errors = {};
    if (!email.trim()) next.email = "Please enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "That email doesn't look right.";
    if (!password) next.password = "Please enter your password.";
    else if (password.length < 6) next.password = "Passwords are at least 6 characters.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;
    setLoading(true);
    window.setTimeout(() => {
      login({ email: email.trim(), remember });
      setLoading(false);
      toast("Welcome back", "Your studio is exactly as you left it.");
      router.push("/dashboard");
    }, 700);
  };

  const continueWithDemo = () => {
    setEmail("amara.khan@example.com");
    setPassword("invitation");
    setErrors({});
    login({ email: "amara.khan@example.com", name: "Amara Khan", remember: true });
    toast("Signed in to the demo studio", "Explore drafts, purchases and the editor.");
    router.push("/dashboard");
  };

  const continueWithGoogle = () => {
    login({ email: "amara.khan@gmail.com", name: "Amara Khan", remember: true });
    toast("Signed in with Google", "This is a frontend demo sign-in.", "info");
    router.push("/dashboard");
  };

  const sendReset = (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail)) {
      toast("Please enter a valid email", "We need somewhere to send the reset link.", "error");
      return;
    }
    setResetSent(true);
    toast("Reset link sent", "Check your inbox for the next step.");
  };

  return (
    <AuthShell
      eyebrow="Welcome back"
      title={
        <>
          Your invitations
          <br />
          <span className="italic text-gold-deep">are waiting.</span>
        </>
      }
      description="Sign in to return to your drafts, purchased invitations and the studio editor."
    >
      {user && (
        <div className="mb-6 flex flex-col gap-3 border border-gold/30 bg-gold/[0.06] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[0.6rem] uppercase tracking-[0.14em] text-gold-deep">Already signed in</p>
            <p className="mt-0.5 text-[0.78rem] font-light text-stone">as {user.name}</p>
          </div>
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 text-[0.58rem] uppercase tracking-[0.14em] text-gold-deep hover:text-ink"
          >
            Continue <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      )}

      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Email address" htmlFor="login-email" error={errors.email}>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" />
            <input
              id="login-email"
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

        <Field label="Password" htmlFor="login-password" error={errors.password}>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setErrors((current) => ({ ...current, password: undefined }));
              }}
              placeholder="At least 6 characters"
              autoComplete="current-password"
              className={cn("input-lux h-12 pl-10 pr-11", errors.password && "border-[#9b3f33]")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-mist transition hover:text-ink"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </Field>

        <div className="flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-[0.72rem] font-light text-stone">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              className="h-3.5 w-3.5 appearance-none border border-ink/25 bg-white checked:border-gold checked:bg-gold"
            />
            Remember me
          </label>
          <button
            type="button"
            onClick={() => {
              setForgotOpen(true);
              setResetEmail(email);
              setResetSent(false);
            }}
            className="text-[0.65rem] font-light text-gold-deep underline decoration-gold/30 underline-offset-4 hover:decoration-gold"
          >
            Forgot password?
          </button>
        </div>

        <Button type="submit" size="lg" className="w-full" loading={loading}>
          Sign in <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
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
        onClick={continueWithDemo}
        className="mt-3 flex w-full items-center justify-center gap-2 border border-dashed border-gold/40 bg-gold/[0.04] py-3 text-[0.6rem] uppercase tracking-[0.14em] text-gold-deep transition hover:bg-gold/[0.08]"
      >
        <Sparkles className="h-3 w-3" /> Use the demo studio account
      </button>

      <p className="mt-6 text-center text-[0.78rem] font-light text-stone">
        New to InvitationArts?{" "}
        <Link href="/signup" className="text-gold-deep underline decoration-gold/30 underline-offset-4 hover:decoration-gold">
          Create an account
        </Link>
      </p>
      <p className="mt-3 text-center text-[0.62rem] font-light text-mist">
        Demo only — any valid email and a 6-character password will sign you in.
      </p>

      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        eyebrow="Password help"
        title="Reset your password"
        description="Enter the email address linked to your account and we'll send a reset link."
        size="sm"
      >
        <div className="p-6 sm:p-8">
          {resetSent ? (
            <div className="text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#7f9279]/40 bg-[#7f9279]/10">
                <Mail className="h-5 w-5 text-[#4e6556]" />
              </span>
              <h3 className="mt-5 font-serif text-2xl">Check your inbox</h3>
              <p className="mt-2 text-sm font-light leading-relaxed text-stone">
                A reset link is on its way to <span className="text-ink">{resetEmail}</span>. It will
                expire in 30 minutes.
              </p>
              <Button onClick={() => setForgotOpen(false)} className="mt-6 w-full" variant="outline">
                Back to sign in
              </Button>
            </div>
          ) : (
            <form onSubmit={sendReset} className="space-y-4">
              <Field label="Email address" htmlFor="reset-email">
                <input
                  id="reset-email"
                  type="email"
                  value={resetEmail}
                  onChange={(event) => setResetEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="input-lux h-11"
                />
              </Field>
              <Button type="submit" className="w-full" size="lg">
                Send reset link
              </Button>
            </form>
          )}
        </div>
      </Modal>
    </AuthShell>
  );
}
