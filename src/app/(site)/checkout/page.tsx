import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your InvitationArts purchase securely. This is a frontend demonstration.",
};

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="container-lux flex min-h-[60vh] items-center justify-center">
          <div className="text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center border border-gold/40 font-serif text-lg text-gold-deep">
              IA
            </span>
            <p className="mt-4 font-serif text-xl text-ink">Preparing checkout…</p>
          </div>
        </div>
      }
    >
      <CheckoutClient />
    </Suspense>
  );
}
