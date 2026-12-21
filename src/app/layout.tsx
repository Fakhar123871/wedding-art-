import type { Metadata, Viewport } from "next";
import "@fontsource/cormorant-garamond/latin-300.css";
import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "@fontsource/jost/latin-300.css";
import "@fontsource/jost/latin-400.css";
import "@fontsource/jost/latin-500.css";
import "@fontsource/jost/latin-600.css";
import "@fontsource/playfair-display/latin-400.css";
import "@fontsource/playfair-display/latin-500.css";
import "@fontsource/playfair-display/latin-600.css";
import "@fontsource/playfair-display/latin-400-italic.css";
import "@fontsource/italiana/latin-400.css";
import "@fontsource/cinzel/latin-400.css";
import "@fontsource/cinzel/latin-500.css";
import "@fontsource/cinzel/latin-600.css";
import "@fontsource/great-vibes/latin-400.css";
import "./globals.css";
import { AppStoreProvider } from "@/lib/store";
import { ToastViewport } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: {
    default: "InvitationArts — Fine Digital Invitations",
    template: "%s · InvitationArts",
  },
  description:
    "Create beautiful animated invitations for weddings and life's most meaningful celebrations. Explore, customise and preview premium digital invitations.",
  keywords: [
    "digital wedding invitations",
    "animated invitations",
    "luxury wedding invitations",
    "nikkah invitation",
    "mehndi invitation",
    "online invitation editor",
  ],
  openGraph: {
    title: "InvitationArts — Fine Digital Invitations",
    description:
      "Heirloom design for the digital age. Explore animated invitations for weddings and life's finest moments.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#fbf7ee",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full">
      <body className="flex min-h-full flex-col bg-ivory text-ink antialiased">
        <AppStoreProvider>
          {children}
          <ToastViewport />
        </AppStoreProvider>
      </body>
    </html>
  );
}
