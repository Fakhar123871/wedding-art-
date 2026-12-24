"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  PencilLine,
  Search,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { cn, initials } from "@/lib/utils";
import { templates } from "@/data/templates";
import { featuredSignatureTemplates, signatureTemplates } from "@/data/signature";
import { TemplateArt } from "@/components/invitation/TemplateCard";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Engagement", href: "/engagement" },
  { label: "Services", href: "/services" },
  { label: "Signature", href: "/signature" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Pricing", href: "/pricing" },
];

const referenceNavLinks = [
  { label: "Designs", href: "/signature" },
  { label: "Atelier", href: "/gallery" },
  { label: "Guides", href: "/how-it-works" },
  { label: "Pricing", href: "/pricing" },
  { label: "Questions", href: "/faqs" },
];

/** The merged landing page keeps one page: its nav scrolls to sections. */
const landingNavLinks = [
  { label: "Designs", href: "#designs" },
  { label: "Guides", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
  { label: "Questions", href: "#faq" },
  { label: "Partners", href: "#partners" },
];

const mobileCategories = ["Wedding", "Nikkah", "Mehndi", "Walima", "Engagement", "Anniversary"];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, toast } = useStore();
  const [announcement, setAnnouncement] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const accountRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const referenceHeader = pathname === "/signature";
  const landingHeader = pathname === "/";
  const primaryLinks = landingHeader ? landingNavLinks : referenceHeader ? referenceNavLinks : navLinks;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!accountOpen) return;
    const onClick = (event: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) setAccountOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [accountOpen]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (searchOpen) {
      const timer = window.setTimeout(() => searchInputRef.current?.focus(), 120);
      return () => window.clearTimeout(timer);
    }
  }, [searchOpen]);

  const results = query.trim()
    ? templates
        .filter(
          (template) =>
            template.title.toLowerCase().includes(query.toLowerCase()) ||
            template.category.toLowerCase().includes(query.toLowerCase()) ||
            template.style.toLowerCase().includes(query.toLowerCase()),
        )
        .slice(0, 4)
    : templates.filter((template) => template.featured).slice(0, 3);

  const signatureResults = query.trim()
    ? signatureTemplates
        .filter((template) => {
          const search = query.toLowerCase();
          return (
            template.title.toLowerCase().includes(search) ||
            template.category.toLowerCase().includes(search) ||
            template.style.toLowerCase().includes(search) ||
            `${template.couple.bride} ${template.couple.groom}`.toLowerCase().includes(search)
          );
        })
        .slice(0, 3)
    : featuredSignatureTemplates.slice(0, 2);

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    router.push(trimmed ? `/gallery?q=${encodeURIComponent(trimmed)}` : "/gallery");
  };

  const handleLogout = () => {
    logout();
    setAccountOpen(false);
    toast("Signed out", "You can sign back in at any time.", "info");
    router.push("/");
  };

  /**
   * In-page anchors from the mobile menu: close the menu first (it locks
   * body scroll), then scroll once the lock is released.
   */
  const followLink = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMenuOpen(false);
    if (!href.startsWith("#")) return;
    event.preventDefault();
    window.setTimeout(() => {
      document.getElementById(href.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  return (
    <>
      <AnimatePresence>
        {announcement && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="relative z-50 overflow-hidden bg-[#0d0d10] text-ivory"
          >
            <div className="container-lux flex min-h-9 items-center justify-center gap-3 px-8 py-1.5 text-center text-[0.55rem] uppercase tracking-[0.12em] text-ivory/75 sm:tracking-[0.2em]">
              <Sparkles className="hidden h-3 w-3 text-gold-light sm:block" />
              <span className="sm:hidden">Wedding season offer: 40% off · Rs 4,999 → Rs 2,999</span>
              <span className="hidden text-center sm:inline">
                Wedding season offer: 40% off every invitation.{" "}
                <span className="text-ivory/45 line-through">Rs 4,999</span> Rs 2,999
              </span>
              <Link href="/#designs" className="hidden items-center gap-1 text-gold-light underline decoration-gold-light/40 underline-offset-4 transition hover:text-ivory sm:flex">
                Choose a design <ArrowRight className="h-3 w-3" />
              </Link>
              <button
                onClick={() => setAnnouncement(false)}
                aria-label="Dismiss announcement"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-ivory/40 transition hover:text-ivory sm:right-5"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <header
        className={cn(
          "sticky top-0 z-40 border-b transition-all duration-500",
          referenceHeader
            ? "border-[#d9cfbd] bg-[#f8f3e8]"
            : scrolled
              ? "border-ink/10 bg-ivory shadow-[0_10px_40px_-25px_rgba(36,33,28,0.35)] backdrop-blur-xl"
              : "border-transparent bg-ivory/80 backdrop-blur-md",
        )}
      >
        <div
          className={cn(
            "flex items-center justify-between gap-4",
            referenceHeader
              ? "mx-auto h-[78px] w-full max-w-[1164px] px-5 sm:px-6"
              : "container-lux h-[74px]",
          )}
        >
          <Link href="/" className="flex shrink-0 items-center" aria-label="InvitationArts home">
            <Image
              src="/logo-wordmark.png"
              alt="InvitationArts — Fine Digital Invitations"
              width={1304}
              height={339}
              priority
              className="h-10 w-auto mix-blend-multiply sm:h-12"
            />
          </Link>

          <nav
            className={cn(
              "hidden items-center",
              referenceHeader ? "gap-7 lg:flex" : "gap-5 xl:flex",
            )}
            aria-label="Primary navigation"
          >
            {primaryLinks.map((link) => {
              const isAnchor = link.href.startsWith("#");
              const base = link.href.split("?")[0];
              const active =
                !isAnchor && (base === "/" ? pathname === "/" : pathname.startsWith(base));
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={cn(
                    "relative py-2 transition-colors duration-300",
                    referenceHeader
                      ? "text-[0.82rem] font-light normal-case tracking-normal"
                      : "text-[0.6rem] uppercase tracking-[0.14em]",
                    active ? "text-ink" : "text-stone hover:text-ink",
                  )}
                >
                  {link.label}
                  <span
                    className={cn(
                      "absolute inset-x-0 -bottom-[1px] mx-auto h-[1px] bg-gold transition-all duration-300",
                      active ? "w-full" : "w-0",
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {landingHeader ? (
              <Link
                href={user ? "/dashboard/invitations" : "/login"}
                className="hidden h-9 items-center rounded-full bg-[#8E1B3A] px-5 text-[0.6rem] uppercase tracking-[0.14em] text-white transition hover:bg-[#74152f] sm:inline-flex"
              >
                My invitations
              </Link>
            ) : referenceHeader ? (
              <>
                <Link
                  href={user ? "/dashboard/invitations" : "/login"}
                  className="hidden text-[0.82rem] font-light text-stone transition hover:text-ink sm:block"
                >
                  {user ? "My Invitations" : "Log in"}
                </Link>
                <Link
                  href="/gallery"
                  className="hidden h-10 items-center rounded-full bg-[#7a1c2a] px-5 text-[0.78rem] font-light text-white transition hover:bg-[#641520] sm:inline-flex"
                >
                  Create an invitation
                </Link>
              </>
            ) : (
              <>
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search invitations"
              className="flex h-9 w-9 items-center justify-center text-stone transition hover:text-ink"
            >
              <Search className="h-[17px] w-[17px]" />
            </button>

            {user ? (
              <div className="relative hidden sm:block" ref={accountRef}>
                <button
                  onClick={() => setAccountOpen((open) => !open)}
                  className="flex h-9 items-center gap-2 border border-ink/15 px-1.5 pr-2.5 text-stone transition hover:border-ink/30 hover:text-ink"
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink font-sans text-[0.55rem] tracking-wide text-ivory">
                    {initials(user.name)}
                  </span>
                  <span className="hidden max-w-[110px] truncate text-[0.6rem] uppercase tracking-[0.12em] lg:block">
                    My Invitations
                  </span>
                  <ChevronDown className="h-3 w-3" />
                </button>
                <AnimatePresence>
                  {accountOpen && (
                    <motion.div
                      role="menu"
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.99 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 top-[calc(100%+10px)] w-60 border border-ink/10 bg-ivory p-2 shadow-[0_24px_60px_-25px_rgba(36,33,28,0.4)]"
                    >
                      <div className="border-b border-ink/10 px-3 pb-3 pt-2">
                        <p className="font-serif text-lg text-ink">{user.name}</p>
                        <p className="truncate text-[0.68rem] font-light text-stone">{user.email}</p>
                      </div>
                      <div className="py-1.5">
                        {[
                          { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
                          { href: "/dashboard/invitations", label: "My Invitations", icon: Heart },
                          { href: "/dashboard/drafts", label: "Drafts", icon: PencilLine },
                          { href: "/dashboard/orders", label: "Orders", icon: ShoppingBag },
                          { href: "/dashboard/profile", label: "Profile", icon: User },
                        ].map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            role="menuitem"
                            className="flex items-center gap-2.5 px-3 py-2 text-[0.72rem] font-light text-stone transition hover:bg-cream/70 hover:text-ink"
                          >
                            <item.icon className="h-3.5 w-3.5 text-gold" />
                            {item.label}
                          </Link>
                        ))}
                      </div>
                      <button
                        onClick={handleLogout}
                        role="menuitem"
                        className="mt-1 flex w-full items-center gap-2.5 border-t border-ink/10 px-3 pb-1 pt-2.5 text-left text-[0.72rem] font-light text-stone transition hover:text-ink"
                      >
                        <LogOut className="h-3.5 w-3.5" /> Sign out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden text-[0.6rem] uppercase tracking-[0.16em] text-stone transition hover:text-ink sm:block"
              >
                Login
              </Link>
            )}

            <Link
              href="/gallery"
              className="hidden h-9 items-center gap-2 bg-ink px-5 text-[0.6rem] uppercase tracking-[0.16em] text-ivory transition hover:bg-gold-deep sm:flex"
            >
              Get Started
            </Link>
              </>
            )}

            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className={cn(
                "flex h-9 w-9 items-center justify-center text-ink",
                referenceHeader ? "lg:hidden" : "xl:hidden",
              )}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={cn(
              "fixed inset-0 z-[90] overflow-y-auto bg-ivory",
              referenceHeader ? "lg:hidden" : "xl:hidden",
            )}
          >
            <div className="flex min-h-full flex-col">
              <div className="container-lux flex h-[74px] items-center justify-between border-b border-ink/10">
                <Link href="/" onClick={() => setMenuOpen(false)} className="flex items-center">
                  <Image
                    src="/logo-wordmark.png"
                    alt="InvitationArts — Fine Digital Invitations"
                    width={1304}
                    height={339}
                    className="h-9 w-auto mix-blend-multiply sm:h-10"
                  />
                </Link>
                <button
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="flex h-9 w-9 items-center justify-center border border-ink/15"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="container-lux flex-1 py-8">
                <nav className="flex flex-col" aria-label="Mobile navigation">
                  {primaryLinks.map((link, index) => (
                    <motion.div
                      key={link.label}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.035 }}
                    >
                      <Link
                        href={link.href}
                        onClick={(event) => followLink(event, link.href)}
                        className="flex items-center justify-between border-b border-ink/10 py-3.5 font-serif text-[1.55rem] text-ink"
                      >
                        {link.label}
                        <ArrowRight className="h-4 w-4 text-gold" />
                      </Link>
                    </motion.div>
                  ))}
                </nav>

                <div className="mt-7">
                  <p className="eyebrow mb-3 text-gold">Popular occasions</p>
                  <div className="flex flex-wrap gap-2">
                    {mobileCategories.map((category) => (
                      <Link
                        key={category}
                        href={category === "Engagement" ? "/engagement" : `/gallery?category=${category}`}
                        className="border border-ink/15 px-3 py-1.5 text-[0.65rem] uppercase tracking-[0.1em] text-stone"
                      >
                        {category}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-3">
                  {user ? (
                    <>
                      <Link href="/dashboard/invitations" className="bg-ink px-5 py-4 text-center text-[0.62rem] uppercase tracking-[0.18em] text-ivory">
                        My Invitations
                      </Link>
                      <button
                        onClick={() => {
                          handleLogout();
                          setMenuOpen(false);
                        }}
                        className="border border-ink/20 px-5 py-4 text-center text-[0.62rem] uppercase tracking-[0.18em] text-stone"
                      >
                        Sign out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link href="/login" className="border border-ink/20 px-5 py-4 text-center text-[0.62rem] uppercase tracking-[0.18em] text-stone">
                        Login
                      </Link>
                      <Link href="/signup" className="bg-ink px-5 py-4 text-center text-[0.62rem] uppercase tracking-[0.18em] text-ivory">
                        Get Started
                      </Link>
                    </>
                  )}
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-ink/10 pt-5">
                  <p className="text-[0.68rem] font-light text-stone">
                    {user ? `Signed in as ${user.name}` : "Fine digital invitations"}
                  </p>
                  <Badge variant="gold">Est. 2018</Badge>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Search the atelier"
        eyebrow="Find your design"
        size="lg"
      >
        <div className="p-6 sm:p-8">
          <form onSubmit={handleSearch} className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
            <input
              ref={searchInputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by design, occasion or style…"
              className="input-lux h-12 pl-11 text-base"
              aria-label="Search invitations"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 flex h-9 -translate-y-1/2 items-center gap-1 bg-ink px-3 text-[0.58rem] uppercase tracking-[0.16em] text-ivory"
            >
              Search <ArrowRight className="h-3 w-3" />
            </button>
          </form>

          <p className="eyebrow mb-4 mt-7 text-gold">{query ? "Matching designs" : "Most loved designs"}</p>
          {results.length || signatureResults.length ? (
            <div className="space-y-6">
              {results.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-3">
                  {results.map((template) => (
                    <Link
                      key={template.id}
                      href={`/invitation/${template.id}`}
                      onClick={() => setSearchOpen(false)}
                      className="group flex gap-3 border border-ink/10 bg-white/40 p-2 transition hover:border-gold/40"
                    >
                      <div className="w-16 shrink-0 overflow-hidden">
                        <TemplateArt template={template} />
                      </div>
                      <div className="min-w-0 py-1">
                        <p className="text-[0.55rem] uppercase tracking-[0.16em] text-gold">{template.category}</p>
                        <p className="mt-1 truncate font-serif text-base leading-tight">{template.title}</p>
                        <p className="mt-1 text-[0.6rem] text-mist">{template.style}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {signatureResults.length > 0 && (
                <div>
                  <div className="mb-3 flex items-center gap-2">
                    <p className="eyebrow text-gold">Live signature collection</p>
                    <span className="flex items-center gap-1 border border-gold/30 bg-gold/[0.06] px-1.5 py-0.5 text-[0.45rem] uppercase tracking-[0.12em] text-gold-deep">
                      <span className="h-1 w-1 animate-pulse rounded-full bg-gold" /> Live
                    </span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {signatureResults.map((template) => (
                      <Link
                        key={template.id}
                        href={`/signature/${template.id}`}
                        onClick={() => setSearchOpen(false)}
                        className="group flex gap-3 border border-ink/10 bg-white/40 p-2 transition hover:border-gold/40"
                      >
                        <div
                          className="aspect-[9/16] w-14 shrink-0 bg-cover bg-center"
                          style={{ backgroundImage: `url(/templates/${template.id}/card-cover.png)` }}
                        />
                        <div className="min-w-0 py-1">
                          <p className="text-[0.55rem] uppercase tracking-[0.16em] text-gold">{template.category}</p>
                          <p className="mt-1 truncate font-serif text-base leading-tight">{template.title}</p>
                          <p className="mt-1 truncate text-[0.6rem] text-mist">{template.style}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="border border-dashed border-ink/15 px-6 py-10 text-center">
              <p className="font-serif text-xl">No designs found</p>
              <p className="mt-1 text-sm font-light text-stone">Try “wedding”, “gold” or “minimal”.</p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            {["Wedding", "Nikkah", "Gold", "Minimal", "Watercolor"].map((term) => (
              <button
                key={term}
                onClick={() => setQuery(term)}
                className="border border-ink/12 px-3 py-1.5 text-[0.6rem] uppercase tracking-[0.12em] text-stone transition hover:border-gold hover:text-gold-deep"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </Modal>
    </>
  );
}
