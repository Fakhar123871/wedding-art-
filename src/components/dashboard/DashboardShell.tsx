"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Bell,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  PencilLine,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { cn, initials } from "@/lib/utils";
import { buttonClasses } from "@/components/ui/Button";

const navGroups = [
  {
    label: "Studio",
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
      { href: "/dashboard/invitations", label: "My Invitations", icon: Heart },
      { href: "/dashboard/drafts", label: "Drafts", icon: PencilLine },
      { href: "/dashboard/purchased", label: "Purchased", icon: BadgeCheck },
    ],
  },
  {
    label: "Account",
    items: [
      { href: "/dashboard/orders", label: "Orders", icon: ShoppingBag },
      { href: "/dashboard/profile", label: "Profile", icon: User },
    ],
  },
];

const pageTitles: Record<string, { eyebrow: string; title: string }> = {
  "/dashboard": { eyebrow: "Studio overview", title: "Overview" },
  "/dashboard/invitations": { eyebrow: "Your collection", title: "My Invitations" },
  "/dashboard/drafts": { eyebrow: "In progress", title: "Drafts" },
  "/dashboard/purchased": { eyebrow: "Unlocked forever", title: "Purchased" },
  "/dashboard/orders": { eyebrow: "Purchase history", title: "Orders" },
  "/dashboard/profile": { eyebrow: "Your details", title: "Profile" },
};

const notifications = [
  { id: "n1", title: "Midnight Gilded is unlocked", description: "Your download is ready whenever you are.", time: "2h ago" },
  { id: "n2", title: "Draft saved", description: "Sara & Hamza — Aurelia was saved to your studio.", time: "Yesterday" },
  { id: "n3", title: "A studio note", description: "New ivory and gold designs have joined the gallery.", time: "3 days ago" },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, login, toast } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [read, setRead] = useState<string[]>([]);
  const notificationRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const page = pageTitles[pathname] ?? { eyebrow: "Studio", title: "Dashboard" };

  useEffect(() => {
    setMobileOpen(false);
    setNotificationsOpen(false);
    setUserOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false);
      }
      if (userRef.current && !userRef.current.contains(event.target as Node)) {
        setUserOpen(false);
      }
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

  const handleLogout = () => {
    logout();
    toast("Signed out", "See you soon.", "info");
    router.push("/");
  };

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    router.push(search.trim() ? `/gallery?q=${encodeURIComponent(search.trim())}` : "/gallery");
  };

  if (!user) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-ivory px-6 text-center">
        <span className="flex h-16 w-16 items-center justify-center border border-gold/40 font-serif text-2xl text-gold-deep">
          IA
        </span>
        <p className="eyebrow mt-6 text-gold">Your private studio</p>
        <h1 className="mt-3 max-w-md font-serif text-[2.4rem] leading-tight text-ink">
          Sign in to see your invitations.
        </h1>
        <p className="mt-3 max-w-sm text-sm font-light leading-relaxed text-stone">
          Your drafts, purchases and downloads live here. Sign in or explore the gallery — no account
          is needed to preview.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link href="/login" className={buttonClasses({ variant: "primary", size: "lg" })}>
            Sign in
          </Link>
          <button
            onClick={() => {
              login({ email: "amara.khan@example.com", name: "Amara Khan" });
              toast("Demo studio restored");
            }}
            className={buttonClasses({ variant: "outline", size: "lg" })}
          >
            Use the demo account
          </button>
        </div>
        <Link href="/" className="mt-6 text-[0.62rem] uppercase tracking-[0.16em] text-mist hover:text-ink">
          Back to InvitationArts
        </Link>
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-[72px] items-center justify-between border-b border-ink/10 px-5">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center border border-gold/60 font-serif text-base text-gold-deep">
            IA
          </span>
          <div>
            <p className="font-serif text-lg leading-none text-ink">InvitationArts</p>
            <p className="mt-1 text-[0.4rem] uppercase tracking-[0.3em] text-mist">Private studio</p>
          </div>
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="flex h-8 w-8 items-center justify-center border border-ink/15 text-stone lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-6">
        {navGroups.map((group) => (
          <div key={group.label} className="mb-6">
            <p className="mb-2 px-3 text-[0.5rem] uppercase tracking-[0.22em] text-mist">{group.label}</p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group flex items-center gap-3 border-l-2 px-3 py-2.5 text-[0.74rem] font-light transition",
                      active
                        ? "border-gold bg-gold/[0.07] text-ink"
                        : "border-transparent text-stone hover:bg-cream/60 hover:text-ink",
                    )}
                  >
                    <item.icon className={cn("h-4 w-4", active ? "text-gold-deep" : "text-mist group-hover:text-gold")} strokeWidth={1.4} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

        <div className="mt-2 border-t border-ink/10 px-3 pt-5">
          <Link
            href="/gallery"
            className="flex items-center justify-between gap-2 bg-ink px-3.5 py-3 text-[0.58rem] uppercase tracking-[0.14em] text-ivory transition hover:bg-gold-deep"
          >
            New invitation <Sparkles className="h-3 w-3 text-gold-light" />
          </Link>
          <Link
            href="/"
            className="mt-3 flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.12em] text-mist transition hover:text-ink"
          >
            <ArrowLeft className="h-3 w-3" /> Back to website
          </Link>
          <Link
            href="/admin"
            className="mt-2 flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.12em] text-mist transition hover:text-ink"
          >
            <Settings className="h-3 w-3" /> Studio admin
          </Link>
        </div>
      </nav>

      <div className="border-t border-ink/10 p-3">
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink font-sans text-[0.58rem] tracking-wider text-ivory">
            {initials(user.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[0.75rem] text-ink">{user.name}</p>
            <p className="truncate text-[0.6rem] font-light text-mist">{user.email}</p>
          </div>
          <button
            onClick={handleLogout}
            aria-label="Sign out"
            className="flex h-7 w-7 items-center justify-center text-mist transition hover:text-ink"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-[#f7f3ea]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[252px] border-r border-ink/10 bg-ivory lg:block">
        {sidebarContent}
      </aside>

      <div className="lg:pl-[252px]">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between gap-4 border-b border-ink/10 bg-ivory/92 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open dashboard menu"
              className="flex h-9 w-9 items-center justify-center border border-ink/15 text-ink lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="hidden text-[0.5rem] uppercase tracking-[0.2em] text-mist sm:block">{page.eyebrow}</p>
              <h1 className="truncate font-serif text-lg leading-tight text-ink sm:text-xl">{page.title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <form onSubmit={submitSearch} className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mist" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search designs…"
                className="h-9 w-52 border border-ink/12 bg-white/50 pl-9 pr-3 text-[0.68rem] font-light text-ink placeholder:text-mist focus:border-gold focus:outline-none xl:w-64"
              />
            </form>

            <div className="relative" ref={notificationRef}>
              <button
                onClick={() => {
                  setNotificationsOpen((open) => !open);
                  setUserOpen(false);
                }}
                aria-label="Notifications"
                className="relative flex h-9 w-9 items-center justify-center border border-ink/12 text-stone transition hover:border-ink/30 hover:text-ink"
              >
                <Bell className="h-4 w-4" />
                {notifications.length > read.length && (
                  <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-gold" />
                )}
              </button>
              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-0 top-[calc(100%+8px)] w-80 border border-ink/10 bg-ivory p-2 shadow-[0_24px_60px_-25px_rgba(36,33,28,0.4)]"
                  >
                    <div className="flex items-center justify-between px-2 py-2">
                      <p className="text-[0.6rem] uppercase tracking-[0.14em] text-stone">Notifications</p>
                      <button
                        onClick={() => setRead(notifications.map((item) => item.id))}
                        className="text-[0.55rem] uppercase tracking-[0.1em] text-gold-deep hover:text-ink"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="space-y-1">
                      {notifications.map((item) => (
                        <div
                          key={item.id}
                          className={cn(
                            "border-l-2 px-2.5 py-2.5",
                            read.includes(item.id) ? "border-transparent opacity-55" : "border-gold bg-gold/[0.04]",
                          )}
                        >
                          <p className="text-[0.7rem] text-ink">{item.title}</p>
                          <p className="mt-0.5 text-[0.62rem] font-light leading-relaxed text-stone">{item.description}</p>
                          <p className="mt-1 text-[0.52rem] uppercase tracking-[0.1em] text-mist">{item.time}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="relative" ref={userRef}>
              <button
                onClick={() => {
                  setUserOpen((open) => !open);
                  setNotificationsOpen(false);
                }}
                className="flex h-9 items-center gap-2 border border-ink/12 px-1.5 pr-2 text-stone transition hover:border-ink/25"
                aria-label="Account menu"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[0.52rem] text-ivory">
                  {initials(user.name)}
                </span>
                <ChevronDown className="h-3 w-3" />
              </button>
              <AnimatePresence>
                {userOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-0 top-[calc(100%+8px)] w-52 border border-ink/10 bg-ivory p-1.5 shadow-[0_24px_60px_-25px_rgba(36,33,28,0.4)]"
                  >
                    <div className="border-b border-ink/10 px-2.5 pb-2.5 pt-1.5">
                      <p className="font-serif text-base text-ink">{user.name}</p>
                      <p className="truncate text-[0.6rem] font-light text-mist">{user.email}</p>
                    </div>
                    <Link href="/dashboard/profile" className="mt-1 flex items-center gap-2 px-2.5 py-2 text-[0.7rem] font-light text-stone hover:bg-cream/60 hover:text-ink">
                      <User className="h-3.5 w-3.5 text-gold" /> Profile
                    </Link>
                    <Link href="/dashboard/orders" className="flex items-center gap-2 px-2.5 py-2 text-[0.7rem] font-light text-stone hover:bg-cream/60 hover:text-ink">
                      <ShoppingBag className="h-3.5 w-3.5 text-gold" /> Orders
                    </Link>
                    <Link href="/" className="flex items-center gap-2 px-2.5 py-2 text-[0.7rem] font-light text-stone hover:bg-cream/60 hover:text-ink">
                      <ArrowUpRight className="h-3.5 w-3.5 text-gold" /> View website
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="mt-1 flex w-full items-center gap-2 border-t border-ink/10 px-2.5 pb-1 pt-2.5 text-left text-[0.7rem] font-light text-stone hover:text-ink"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="px-4 py-7 sm:px-6 sm:py-9 lg:px-8">{children}</main>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[80] lg:hidden">
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#0a130e]/50 backdrop-blur-[2px]"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
            />
            <motion.aside
              initial={{ x: -40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -40, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 left-0 w-[280px] bg-ivory shadow-2xl"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
