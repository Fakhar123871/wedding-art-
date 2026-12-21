"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Grid2X2,
  List,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { templates } from "@/data/templates";
import { signatureTemplates } from "@/data/signature";
import { categories } from "@/data/categories";
import { TemplateCard } from "@/components/invitation/TemplateCard";
import { buttonClasses } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const priceOptions = [
  { id: "all", label: "All prices" },
  { id: "under30", label: "Under $30" },
  { id: "30to45", label: "$30 – $45" },
  { id: "45to60", label: "$45 – $60" },
  { id: "over60", label: "$60+" },
];

const sortOptions = [
  { id: "featured", label: "Featured" },
  { id: "newest", label: "Newest arrivals" },
  { id: "popular", label: "Most popular" },
  { id: "price-low", label: "Price: low to high" },
  { id: "price-high", label: "Price: high to low" },
];

const styles = Array.from(new Set(templates.map((template) => template.style))).sort();

function GallerySkeleton() {
  return (
    <div className="container-lux pb-24">
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-8">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index}>
            <div className="aspect-[3/4] animate-pulse bg-cream" />
            <div className="mt-4 h-3 w-20 animate-pulse bg-cream" />
            <div className="mt-3 h-5 w-40 animate-pulse bg-cream" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function GalleryClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get("q") ?? "";
  const initialCategory = searchParams.get("category") ?? "All";
  const initialStyle = searchParams.get("style") ?? "All styles";

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(
    categories.some((item) => item.name === initialCategory) ? initialCategory : "All",
  );
  const [style, setStyle] = useState(styles.includes(initialStyle) ? initialStyle : "All styles");
  const [price, setPrice] = useState("all");
  const [sort, setSort] = useState("featured");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [visible, setVisible] = useState(9);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    if (initialCategory === "Engagement") router.replace("/engagement");
  }, [initialCategory, router]);

  useEffect(() => {
    setLoading(true);
    const timer = window.setTimeout(() => setLoading(false), 320);
    return () => window.clearTimeout(timer);
  }, [query, category, style, price, sort]);

  useEffect(() => {
    setVisible(9);
  }, [query, category, style, price, sort]);

  useEffect(() => {
    if (initialQuery || initialCategory !== "All" || initialStyle !== "All styles") {
      setQuery(initialQuery);
      setCategory(categories.some((item) => item.name === initialCategory) ? initialCategory : "All");
      setStyle(styles.includes(initialStyle) ? initialStyle : "All styles");
    }
    // Only respond to a new incoming navigation.
  }, [initialQuery, initialCategory, initialStyle]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    let list = templates.filter((template) => {
      const matchesQuery =
        !search ||
        template.title.toLowerCase().includes(search) ||
        template.style.toLowerCase().includes(search) ||
        template.category.toLowerCase().includes(search) ||
        template.description.toLowerCase().includes(search);
      const matchesCategory = category === "All" || template.category === category;
      const matchesStyle = style === "All styles" || template.style === style;
      const matchesPrice =
        price === "all" ||
        (price === "under30" && template.price < 30) ||
        (price === "30to45" && template.price >= 30 && template.price <= 45) ||
        (price === "45to60" && template.price > 45 && template.price <= 60) ||
        (price === "over60" && template.price > 60);
      return matchesQuery && matchesCategory && matchesStyle && matchesPrice;
    });

    list = [...list];
    switch (sort) {
      case "newest":
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case "popular":
        list.sort((a, b) => b.sales - a.sales);
        break;
      case "price-low":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        list.sort((a, b) => b.price - a.price);
        break;
      default:
        list.sort((a, b) => Number(b.featured) - Number(a.featured) || b.sales - a.sales);
    }
    return list;
  }, [query, category, style, price, sort]);

  const shown = filtered.slice(0, visible);
  const activeFilters = [
    category !== "All" ? { key: "category", label: category, clear: () => setCategory("All") } : null,
    style !== "All styles" ? { key: "style", label: style, clear: () => setStyle("All styles") } : null,
    price !== "all"
      ? {
          key: "price",
          label: priceOptions.find((option) => option.id === price)?.label ?? price,
          clear: () => setPrice("all"),
        }
      : null,
    query.trim() ? { key: "query", label: `“${query.trim()}”`, clear: () => setQuery("") } : null,
  ].filter(Boolean) as { key: string; label: string; clear: () => void }[];

  const clearAll = () => {
    setQuery("");
    setCategory("All");
    setStyle("All styles");
    setPrice("all");
    setSort("featured");
  };

  return (
    <>
      <section className="relative overflow-hidden border-b border-ink/10 bg-paper/50">
        <div className="pointer-events-none absolute -right-20 -top-40 h-[480px] w-[480px] rounded-full border border-gold/15" />
        <div className="pointer-events-none absolute right-20 top-10 h-64 w-64 rounded-full border border-gold/10" />
        <div className="container-lux relative pb-12 pt-10 sm:pb-14 sm:pt-14">
          <nav className="mb-8 flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.15em] text-mist">
            <Link href="/" className="transition hover:text-ink">
              Home
            </Link>
            <span>/</span>
            <span className="text-ink">Design Gallery</span>
          </nav>
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="mb-4 flex items-center gap-3">
                <span className="h-px w-8 bg-gold" />
                <span className="eyebrow text-gold">The atelier collection</span>
              </div>
              <h1 className="display-title text-[2.6rem] leading-[0.98] text-ink sm:text-[3.6rem] lg:text-[4.4rem]">
                The Design
                <br />
                <span className="italic text-gold-deep">Gallery.</span>
              </h1>
              <p className="mt-5 max-w-lg text-[0.92rem] font-light leading-[1.8] text-stone">
                {templates.length} designs, {styles.length} signature styles and one very
                particular vision. Preview every detail and customise any design — free.
              </p>
            </div>
            <div className="flex gap-8 border-t border-ink/10 pt-5 lg:border-none lg:pt-0">
              <div>
                <p className="font-serif text-3xl leading-none text-ink">{templates.length}</p>
                <p className="mt-2 text-[0.55rem] uppercase tracking-[0.16em] text-mist">Designs</p>
              </div>
              <div>
                <p className="font-serif text-3xl leading-none text-ink">{styles.length}</p>
                <p className="mt-2 text-[0.55rem] uppercase tracking-[0.16em] text-mist">Signature styles</p>
              </div>
              <div>
                <p className="font-serif text-3xl leading-none text-ink">4.9</p>
                <p className="mt-2 text-[0.55rem] uppercase tracking-[0.16em] text-mist">Average rating</p>
              </div>
            </div>
          </div>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by design, occasion or style…"
                aria-label="Search designs"
                className="h-12 w-full border border-ink/15 bg-ivory pl-11 pr-10 text-sm font-light text-ink placeholder:text-mist/70 focus:border-gold focus:outline-none"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-mist hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <button
              onClick={() => setFiltersOpen((open) => !open)}
              className={cn(
                "flex h-12 items-center justify-center gap-2 border px-5 text-[0.62rem] uppercase tracking-[0.16em] transition lg:hidden",
                filtersOpen ? "border-ink bg-ink text-ivory" : "border-ink/15 text-stone",
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" /> Filters
            </button>
          </div>

          <div className={cn("mt-5", !filtersOpen && "hidden lg:block")}>
            <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <button
                onClick={() => setCategory("All")}
                className={cn(
                  "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border pl-1.5 pr-3.5 text-[0.56rem] uppercase tracking-[0.12em] transition-all duration-300",
                  category === "All"
                    ? "border-ink bg-ink text-ivory shadow-[0_10px_24px_-14px_rgba(22,42,33,0.85)]"
                    : "border-ink/15 bg-white/60 text-stone shadow-[0_6px_18px_-14px_rgba(22,42,33,0.5)] hover:border-gold/60 hover:text-ink",
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border",
                    category === "All" ? "border-white/30 bg-white/10 text-gold-light" : "border-gold/40 bg-gold/10 text-gold-deep",
                  )}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                All events
              </button>
              {categories.map((item) => (
                <button
                  key={item.name}
                  onClick={() => {
                    if (item.name === "Engagement") {
                      router.push("/engagement");
                      return;
                    }
                    setCategory(item.name);
                  }}
                  className={cn(
                    "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border pl-1.5 pr-3.5 text-[0.56rem] uppercase tracking-[0.12em] transition-all duration-300",
                    category === item.name
                      ? "border-ink bg-ink text-ivory shadow-[0_10px_24px_-14px_rgba(22,42,33,0.85)]"
                      : "border-ink/15 bg-white/60 text-stone shadow-[0_6px_18px_-14px_rgba(22,42,33,0.5)] hover:border-gold/60 hover:text-ink",
                  )}
                >
                  <span
                    className={cn(
                      "relative h-7 w-7 shrink-0 overflow-hidden rounded-full border",
                      category === item.name ? "border-white/40" : "border-ink/10",
                    )}
                  >
                    <Image
                      src={item.image ?? "/art/arch-frame.svg"}
                      alt=""
                      fill
                      sizes="28px"
                      className="object-cover"
                    />
                  </span>
                  {item.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-lux py-8 sm:py-10">
        <Link
          href="/signature"
          className="group mb-6 flex flex-col gap-3 border border-white/10 bg-[#12211a] px-5 py-4 text-ivory transition hover:border-gold/40 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-8 items-center gap-1.5 border border-gold/30 px-2 text-[0.5rem] uppercase tracking-[0.14em] text-gold-light">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold-light" /> Live
            </span>
            <div>
              <p className="font-serif text-lg leading-tight">The Signature Collection</p>
              <p className="text-[0.65rem] font-light text-ivory/45">
                {signatureTemplates.length} hand-drawn card-art invitations with motion, music and RSVP.
              </p>
            </div>
          </div>
          <span className="flex shrink-0 items-center gap-2 text-[0.58rem] uppercase tracking-[0.14em] text-gold-light transition group-hover:gap-3 group-hover:text-ivory">
            Open the live collection <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <div className="flex flex-col gap-4 border-b border-ink/10 pb-5 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-[0.72rem] font-light text-stone">
            Showing <span className="text-ink">{shown.length}</span> of{" "}
            <span className="text-ink">{filtered.length}</span> designs
            {activeFilters.length > 0 && <span className="text-mist"> · filtered</span>}
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <select
                value={style}
                onChange={(event) => setStyle(event.target.value)}
                aria-label="Filter by style"
                className="h-9 appearance-none border border-ink/15 bg-ivory pl-3 pr-8 text-[0.62rem] uppercase tracking-[0.12em] text-stone hover:border-ink/30 focus:border-gold focus:outline-none"
              >
                <option>All styles</option>
                {styles.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-mist" />
            </div>
            <div className="relative">
              <select
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                aria-label="Filter by price"
                className="h-9 appearance-none border border-ink/15 bg-ivory pl-3 pr-8 text-[0.62rem] uppercase tracking-[0.12em] text-stone hover:border-ink/30 focus:border-gold focus:outline-none"
              >
                {priceOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-mist" />
            </div>
            <div className="relative">
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                aria-label="Sort designs"
                className="h-9 appearance-none border border-ink/15 bg-ivory pl-3 pr-8 text-[0.62rem] uppercase tracking-[0.12em] text-stone hover:border-ink/30 focus:border-gold focus:outline-none"
              >
                {sortOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-mist" />
            </div>
            <div className="ml-auto flex border border-ink/15">
              <button
                onClick={() => setView("grid")}
                aria-label="Grid view"
                aria-pressed={view === "grid"}
                className={cn("flex h-9 w-9 items-center justify-center transition", view === "grid" ? "bg-ink text-ivory" : "text-stone hover:text-ink")}
              >
                <Grid2X2 className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setView("list")}
                aria-label="List view"
                aria-pressed={view === "list"}
                className={cn("flex h-9 w-9 items-center justify-center transition", view === "list" ? "bg-ink text-ivory" : "text-stone hover:text-ink")}
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {activeFilters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 py-4">
            {activeFilters.map((filter) => (
              <button
                key={filter.key}
                onClick={filter.clear}
                className="group flex items-center gap-1.5 border border-gold/30 bg-gold/[0.06] px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.1em] text-gold-deep"
              >
                {filter.label}
                <X className="h-2.5 w-2.5 transition hover:text-ink" />
              </button>
            ))}
            <button onClick={clearAll} className="text-[0.6rem] uppercase tracking-[0.12em] text-mist underline underline-offset-4 hover:text-ink">
              Clear all
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="py-10">
                <GallerySkeleton />
              </div>
            </motion.div>
          ) : filtered.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="my-16 flex flex-col items-center border border-dashed border-ink/15 px-6 py-16 text-center"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/30 text-gold">
                <Sparkles className="h-5 w-5" strokeWidth={1.2} />
              </span>
              <h2 className="mt-5 font-serif text-2xl">No designs found</h2>
              <p className="mt-2 max-w-sm text-sm font-light leading-relaxed text-stone">
                Try a different occasion, a broader price range or one of our most-loved designs.
              </p>
              <button onClick={clearAll} className={buttonClasses({ variant: "outline", size: "md", className: "mt-6" })}>
                Clear all filters
              </button>
            </motion.div>
          ) : (
            <motion.div key={`${view}-${category}-${style}-${price}-${sort}-${query}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
              {view === "grid" ? (
                <div className="grid grid-cols-1 gap-x-4 gap-y-10 pt-8 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
                  {shown.map((template, index) => (
                    <TemplateCard key={template.id} template={template} index={index} />
                  ))}
                </div>
              ) : (
                <div className="space-y-8 pt-8">
                  {shown.map((template, index) => (
                    <TemplateCard key={template.id} template={template} index={index} layout="list" />
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {!loading && filtered.length > 0 && (
          <div className="mt-14 flex flex-col items-center gap-4 border-t border-ink/10 pt-8">
            {visible < filtered.length ? (
              <>
                <button
                  onClick={() => setVisible((count) => count + 9)}
                  className={buttonClasses({ variant: "outline", size: "lg", className: "min-w-[220px]" })}
                >
                  Load more designs
                </button>
                <p className="text-[0.65rem] font-light text-mist">
                  {visible} of {filtered.length} · curated, never crowded
                </p>
              </>
            ) : (
              <div className="text-center">
                <p className="script-accent text-2xl text-gold/80">You’ve seen every design.</p>
                <p className="mt-1 text-[0.7rem] font-light text-mist">
                  Ready to make one yours?{" "}
                  <Link href="/how-it-works" className="link-underline text-gold-deep">
                    How it works
                  </Link>
                </p>
              </div>
            )}
          </div>
        )}
      </section>
    </>
  );
}


