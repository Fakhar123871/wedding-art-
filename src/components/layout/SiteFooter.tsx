"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ArrowRight, Mail } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

function InstagramMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className={className}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className={className}>
      <path d="M14.5 21v-7h2.4l.4-3h-2.8V9.2c0-.9.3-1.5 1.6-1.5h1.4V5c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9V11H9v3h2.4v7" />
    </svg>
  );
}

function PinterestMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.3 20c.6-1.7 1.8-5.7 1.8-5.7.4.8 1.4 1.5 2.6 1.5 3 0 5-2.6 5-5.7 0-3-2.4-5.2-5.5-5.2-3.9 0-6 2.5-6 5.2 0 1.2.4 2.5 1.5 3 .2.1.3 0 .4-.2l.2-.7c.1-.2 0-.3-.1-.5-.3-.4-.6-1-.6-1.9 0-2 1.5-3.7 4-3.7 2.3 0 3.8 1.5 3.8 3.6 0 2.4-1.2 4.3-2.9 4.3-.9 0-1.5-.7-1.3-1.6.3-1.1.8-2.2.8-3 0-.7-.4-1.3-1.2-1.3-.9 0-1.7 1-1.7 2.3 0 .8.3 1.4.3 1.4l-1.1 4.9c-.2 1-.1 2.3 0 3.2" />
    </svg>
  );
}

function YoutubeMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className={className}>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="m10 9 5 3-5 3Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

const columns = [
  {
    title: "Explore",
    links: [
      { label: "Design Gallery", href: "/gallery" },
      { label: "Services", href: "/services" },
      { label: "Signature Collection", href: "/signature" },
      { label: "How It Works", href: "/how-it-works" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    title: "Occasions",
    links: [
      { label: "Nikkah", href: "/gallery?category=Nikkah" },
      { label: "Mehndi", href: "/gallery?category=Mehndi" },
      { label: "Walima", href: "/gallery?category=Walima" },
      { label: "Engagement", href: "/engagement" },
    ],
  },
  {
    title: "Studio",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "FAQs", href: "/faqs" },
      { label: "Studio Admin", href: "/admin" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms & Conditions", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Refund Policy", href: "/refund-policy" },
      { label: "Accessibility", href: "/terms#accessibility" },
    ],
  },
];

const socials = [
  { label: "Instagram", href: "https://instagram.com", icon: InstagramMark },
  { label: "Facebook", href: "https://facebook.com", icon: FacebookMark },
  { label: "Pinterest", href: "https://pinterest.com", icon: PinterestMark },
  { label: "YouTube", href: "https://youtube.com", icon: YoutubeMark },
];

export function SiteFooter() {
  const { toast } = useStore();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const subscribe = (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast("Please enter a valid email", "We need a real address to send inspiration to.", "error");
      return;
    }
    setSubscribed(true);
    toast("You're on the list", "Expect a little beauty in your inbox soon.");
    setEmail("");
  };

  return (
    <footer className="relative overflow-hidden bg-[#12211a] text-ivory">
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full border border-gold/10" />
      <div className="pointer-events-none absolute -right-10 -top-10 h-60 w-60 rounded-full border border-gold/10" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-80 w-80 border-r border-t border-gold/10 rotate-45 translate-x-[-40%] translate-y-[40%]" />

      <div className="container-lux relative">
        <div className="grid gap-12 border-b border-white/10 py-16 lg:grid-cols-[1.2fr_1fr] lg:gap-20 lg:py-20">
          <div>
            <div className="mb-7 inline-flex items-center rounded-xl bg-ivory px-4 py-3 shadow-[0_12px_30px_-20px_rgba(0,0,0,0.65)]">
              <Image
                src="/logo-full.png"
                alt="InvitationArts — Fine Digital Invitations"
                width={1304}
                height={941}
                className="h-20 w-auto mix-blend-multiply sm:h-24"
              />
            </div>
            <p className="max-w-md text-[0.92rem] font-light leading-[1.9] text-ivory/50">
              Heirloom design for the digital age. We create animated, personal invitations for the
              moments that deserve to be remembered.
            </p>
            <div className="mt-8 flex gap-2.5">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center border border-white/15 text-ivory/50 transition hover:border-gold/60 hover:text-gold-light"
                >
                  <social.icon className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="eyebrow text-gold-light">The studio letter</p>
            <h3 className="mt-3 font-serif text-[1.8rem] leading-tight">A little inspiration, occasionally.</h3>
            <p className="mt-2 text-sm font-light leading-relaxed text-ivory/45">
              New designs, styling notes and early access to seasonal collections.
            </p>
            <form onSubmit={subscribe} className="mt-5">
              <div className="flex border-b border-white/25 focus-within:border-gold">
                <Mail className="mt-[14px] h-4 w-4 shrink-0 text-gold/70" />
                <input
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setSubscribed(false);
                  }}
                  type="email"
                  placeholder="Your email address"
                  aria-label="Email address"
                  className="h-11 flex-1 border-0 bg-transparent px-3 text-sm font-light text-ivory placeholder:text-ivory/30 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="flex h-11 w-11 items-center justify-center text-gold-light transition hover:text-ivory"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              <p className={cn("mt-2 text-[0.62rem] font-light", subscribed ? "text-gold-light" : "text-ivory/25")}>
                {subscribed ? "Thank you — you’re subscribed." : "No noise. Unsubscribe at any time."}
              </p>
            </form>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 py-12 sm:grid-cols-4 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
          <div className="col-span-2 sm:col-span-4 lg:col-span-1">
            <p className="eyebrow text-ivory/30">Designed in</p>
            <p className="mt-2 font-serif text-xl text-ivory/80">California & Lahore</p>
            <p className="mt-2 max-w-[220px] text-[0.72rem] font-light leading-relaxed text-ivory/35">
              Creating for celebrations across the world, in every timezone.
            </p>
          </div>
          {columns.map((column) => (
            <div key={column.title}>
              <p className="eyebrow mb-4 text-gold-light">{column.title}</p>
              <ul className="space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-[0.78rem] font-light text-ivory/45 transition hover:text-ivory"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 py-6 text-[0.62rem] font-light text-ivory/30 sm:flex-row">
          <p>© 2026 InvitationArts Studio. All rights reserved.</p>
          <p className="flex items-center gap-2">
            Made with <span className="text-gold-light">♥</span> for life’s finest moments
          </p>
        </div>
      </div>
    </footer>
  );
}

