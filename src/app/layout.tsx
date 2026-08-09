import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, Noto_Serif_JP } from "next/font/google";

import { PageTransitionProvider, SmoothScrollProvider } from "@leadstrikes/motion-engine";

import { SushiScrollbar } from "@/components/ui/SushiScrollbar";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { media, site } from "@/content/site";

import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const notoSerifJP = Noto_Serif_JP({
  variable: "--font-noto-serif-jp",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://watsang.co.il"),
  title: {
    default: site.fullName,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  openGraph: {
    title: site.fullName,
    description: site.description,
    type: "website",
    locale: "en_US",
    siteName: site.fullName,
    images: [{ url: media.sashimiPlatter }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#14100c",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${inter.variable} ${notoSerifJP.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/*
          Entrance animations start from opacity 0. Without this the server
          HTML paints at full opacity for a frame before GSAP takes over,
          which reads as a flash. Set synchronously, before first paint.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add('js')`,
          }}
        />
      </head>
      <body className="bg-charcoal text-paper">
        <SmoothScrollProvider>
          <PageTransitionProvider variant="fade" color="#14100c">
            {children}
          </PageTransitionProvider>
          <SushiScrollbar />
          <WhatsAppButton />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
