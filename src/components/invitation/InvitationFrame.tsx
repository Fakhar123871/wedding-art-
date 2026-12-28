"use client";

import { useEffect, useState } from "react";

/**
 * Full-viewport iframe around the raw invitation document (`/i/<slug>`).
 * Forwards the page hash (`#open`, `#page2`, …) into the iframe so template
 * deep links keep working on the public custom URL.
 */
export function InvitationFrame({ slug }: { slug: string }) {
  const [src, setSrc] = useState(`/i/${slug}`);

  useEffect(() => {
    const apply = () => setSrc(`/i/${slug}${window.location.hash}`);
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, [slug]);

  return (
    <div className="fixed inset-0 bg-[#0d1411]">
      <iframe
        src={src}
        title="Invitation"
        allow="autoplay; fullscreen"
        className="h-full w-full border-0"
      />
    </div>
  );
}
