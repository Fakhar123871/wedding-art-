"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BadgePercent,
  Bell,
  ChevronDown,
  ExternalLink,
  FolderTree,
  GalleryHorizontalEnd,
  Image,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Settings,
  ShoppingBag,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

const groups = [
  {
    label: "Studio",
    items: [
      { href: "/admin", label: "Overview", icon: LayoutDashboard },
      { href: "/admin/templates", label: "Templates", icon: GalleryHorizontalEnd },
      { href: "/admin/categories", label: "Categories", icon: FolderTree },
      { href: "/admin/media", label: "Media Library", icon: Image },
    ],
  },
  {
    label: "Commerce",
    items: [
      { href: "/admin/customers", label: "Customers", icon: Users },
      { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
      { href: "/admin/payments", label: "Payments", icon: Wallet },
      { href: "/admin/coupons", label: "Coupons", icon: BadgePercent },
      { href: "/admin/reviews", label: "Reviews", icon: MessageSquareQuote },
    ],
  },
  {
    label: "System",
    items: [{ href: "/admin/settings", label: "Website Settings", icon: Settings }],
  },
];

const titles: Record<string, { eyebrow: string; title: string }> = {
  "/admin": { eyebrow: "Studio admin", title: "Overview" },
  "/admin/templates": { eyebrow: "Design catalogue", title: "Template Management" },
  "/admin/categories": { eyebrow: "Catalogue structure", title: "Category Management" },
  "/admin/media": { eyebrow: "Assets", title: "Media Library" },
  "/admin/customers": { eyebrow: "People", title: "Customers" },
  "/admin/orders": { eyebrow: "Commerce", title: "Orders" },
  "/admin/payments": { eyebrow: "Finance", title: "Payments" },
  "/admin/coupons": { eyebrow: "Marketing", title: "Coupons" },
  "/admin/reviews": { eyebrow: "Community", title: "Reviews" },
  "/admin/settings": { eyebrow: "System", title: "Website Settings" },
};

const alerts = [
  { id: "a1", title: "New order received", detail: "IA-2048 · Midnight Gilded · $55", time: "12 min ago" },
  { id: "a2", title: "Review awaiting approval", detail: "Sofia Rossi on The Golden Hour", time: "48 min ago" },
  { id: "a3", title: "Low coupon inventory", detail: "STUDIO25 has 18 redemptions left", time: "2 hours ago" },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [read, setRead] = useState<string[]>([]);
  const alertsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const page = titles[pathname] ?? { eyebrow: "Studio admin", title: "Admin" };

  useEffect(() => {
    setMobileOpen(false);
    setAlertsOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (alertsRef.current && !alertsRef.current.contains(event.target as Node)) setAlertsOpen(false);
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const sidebar = (
    <div className="flex h-full flex-col bg-[#0f1d16] text-ivory">
      <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-5">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center border border-gold/50 font-serif text-base text-gold-light">
            IA
          </span>
          <div>
            <p className="font-serif text-lg leading-none">InvitationArts</p>
            <p className="mt-1 text-[0.4rem] uppercase tracking-[0.3em] text-ivory/35">Studio admin</p>
          </div>
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="flex h-8 w-8 items-center justify-center border border-white/15 text-ivory/60 lg:hidden"
          aria-label="Close admin menu"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5">
        {groups.map((group) => (
          <div key={group.label} className="mb-5">
            <p className="mb-2 px-3 text-[0.48rem] uppercase tracking-[0.22em] text-ivory/25">{group.label}</p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group relative flex items-center gap-3 px-3 py-2.5 text-[0.73rem] font-light transition",
                      active ? "bg-gold/10 text-ivory" : "text-ivory/50 hover:bg-white/[0.04] hover:text-ivory",
                    )}
                  >
                    {active && <span className="absolute inset-y-1.5 left-0 w-[2px] bg-gold" />}
                    <item.icon className={cn("h-4 w-4", active ? "text-gold-light" : "text-ivory/35 group-hover:text-gold/70")} strokeWidth={1.4} />
                    {item.label}
                    {item.href === "/admin/reviews" && (
                      <span className="ml-auto flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[0.45rem] text-white">2</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <Link
          href="/"
          className="mb-3 flex items-center justify-center gap-2 border border-white/15 py-2.5 text-[0.55rem] uppercase tracking-[0.12em] text-ivory/45 transition hover:border-gold/40 hover:text-ivory"
        >
          <ExternalLink className="h-3 w-3" /> View storefront
        </Link>
        <div className="flex items-center gap-2.5 px-1.5 py-1">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold/15 font-sans text-[0.58rem] tracking-wider text-gold-light">ZM</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[0.72rem] text-ivory/80">Zoya Malik</p>
            <p className="truncate text-[0.55rem] font-light text-ivory/30">Studio admin</p>
          </div>
          <Link href="/admin/settings" aria-label="Admin settings" className="text-ivory/35 transition hover:text-ivory">
            <Settings className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-[#f6f1e7]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] lg:block">{sidebar}</aside>

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between gap-4 border-b border-ink/10 bg-[#fbf7ee]/92 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="flex h-9 w-9 items-center justify-center border border-ink/15 text-ink lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="hidden text-[0.5rem] uppercase tracking-[0.18em] text-mist sm:block">{page.eyebrow}</span>
                <span className="hidden h-3 w-px bg-ink/15 sm:block" />
                <Badge variant="outline" className="hidden sm:inline-flex">Admin</Badge>
              </div>
              <h1 className="truncate font-serif text-lg leading-tight text-ink sm:text-xl">{page.title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="hidden h-9 items-center gap-1.5 border border-ink/12 px-3 text-[0.56rem] uppercase tracking-[0.12em] text-stone transition hover:border-ink/30 hover:text-ink sm:flex"
            >
              <ExternalLink className="h-3 w-3" /> View site
            </Link>

            <div className="relative" ref={alertsRef}>
              <button
                onClick={() => {
                  setAlertsOpen((open) => !open);
                  setProfileOpen(false);
                }}
                aria-label="Admin notifications"
                className="relative flex h-9 w-9 items-center justify-center border border-ink/12 text-stone transition hover:border-ink/30 hover:text-ink"
              >
                <Bell className="h-4 w-4" />
                {alerts.length > read.length && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-gold" />}
              </button>
              <AnimatePresence>
                {alertsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-0 top-[calc(100%+8px)] w-80 border border-ink/10 bg-ivory p-2 shadow-[0_24px_60px_-25px_rgba(36,33,28,0.4)]"
                  >
                    <div className="flex items-center justify-between px-2 py-2">
                      <p className="text-[0.58rem] uppercase tracking-[0.14em] text-stone">Studio alerts</p>
                      <button onClick={() => setRead(alerts.map((a) => a.id))} className="text-[0.52rem] uppercase tracking-[0.1em] text-gold-deep">
                        Mark read
                      </button>
                    </div>
                    {alerts.map((alert) => (
                      <div
                        key={alert.id}
                        className={cn(
                          "border-l-2 px-2.5 py-2.5",
                          read.includes(alert.id) ? "border-transparent opacity-55" : "border-gold bg-gold/[0.04]",
                        )}
                      >
                        <p className="text-[0.7rem] text-ink">{alert.title}</p>
                        <p className="mt-0.5 text-[0.62rem] font-light text-stone">{alert.detail}</p>
                        <p className="mt-1 text-[0.5rem] uppercase tracking-[0.1em] text-mist">{alert.time}</p>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="relative" ref={profileRef}>
              <button
                onClick={() => {
                  setProfileOpen((open) => !open);
                  setAlertsOpen(false);
                }}
                className="flex h-9 items-center gap-2 border border-ink/12 px-1.5 pr-2 text-stone transition hover:border-ink/25"
                aria-label="Admin profile menu"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[0.5rem] text-ivory">ZM</span>
                <ChevronDown className="h-3 w-3" />
              </button>
              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-0 top-[calc(100%+8px)] w-52 border border-ink/10 bg-ivory p-1.5 shadow-[0_24px_60px_-25px_rgba(36,33,28,0.4)]"
                  >
                    <div className="border-b border-ink/10 px-2.5 pb-2.5 pt-1.5">
                      <p className="font-serif text-base text-ink">Zoya Malik</p>
                      <p className="text-[0.58rem] font-light text-mist">zoya@invitationarts.com</p>
                    </div>
                    <Link href="/admin/settings" className="mt-1 flex items-center gap-2 px-2.5 py-2 text-[0.7rem] font-light text-stone hover:bg-cream/60 hover:text-ink">
                      <Settings className="h-3.5 w-3.5 text-gold" /> Website settings
                    </Link>
                    <Link href="/dashboard" className="flex items-center gap-2 px-2.5 py-2 text-[0.7rem] font-light text-stone hover:bg-cream/60 hover:text-ink">
                      <Users className="h-3.5 w-3.5 text-gold" /> Customer dashboard
                    </Link>
                    <Link href="/login" className="mt-1 flex items-center gap-2 border-t border-ink/10 px-2.5 pb-1 pt-2.5 text-[0.7rem] font-light text-stone hover:text-ink">
                      <LogOut className="h-3.5 w-3.5" /> Sign out of admin
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 sm:py-8 lg:px-8">{children}</main>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[80] lg:hidden">
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
              onClick={() => setMobileOpen(false)}
              aria-label="Close admin menu"
            />
            <motion.aside
              initial={{ x: -40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -40, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 left-0 w-[280px] shadow-2xl"
            >
              {sidebar}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
