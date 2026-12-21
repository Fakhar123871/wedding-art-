import { Suspense } from "react";
import type { Metadata } from "next";
import { GalleryClient } from "@/components/gallery/GalleryClient";
import { templates } from "@/data/templates";

export const metadata: Metadata = {
  title: "Design Gallery",
  description:
    `Explore ${templates.length} premium animated invitation designs across weddings, Nikkah, Mehndi, Walima, engagements and anniversaries.`,
};

function GalleryFallback() {
  return (
    <div className="container-lux py-20">
      <div className="h-10 w-52 animate-pulse bg-cream" />
      <div className="mt-10 grid grid-cols-2 gap-6 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="aspect-[3/4] animate-pulse bg-cream" />
        ))}
      </div>
    </div>
  );
}

export default function GalleryPage() {
  return (
    <Suspense fallback={<GalleryFallback />}>
      <GalleryClient />
    </Suspense>
  );
}
