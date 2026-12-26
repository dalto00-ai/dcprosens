import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import SiteChrome from "@/components/SiteChrome";
import AnalyticsLoader from "@/components/AnalyticsLoader";
import CookieConsentBanner from "@/components/CookieConsentBanner";
import WebMcpProvider from "@/components/WebMcpProvider";
import { AuthProvider } from "@/components/AuthProvider";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://dcprosens.com"),
  title: {
    default: "DCPROSENS | Ultimate Sensitivity Converter & DPI Tool",
    template: "%s | DCPROSENS",
  },
  description:
    "The world's best sensitivity converter and gaming utility tool for competitive gamers. Convert sensitivity between Valorant, CS2, Apex Legends, Overwatch and more.",
  keywords: [
    "sensitivity converter",
    "gaming sensitivity",
    "valorant sensitivity",
    "cs2 sensitivity",
    "eDPI calculator",
    "DPI calculator",
    "cm/360 calculator",
    "mouse sensitivity converter",
    "apex legends sensitivity",
    "overwatch sensitivity",
    "pro player settings",
    "fps sensitivity tool",
    "valorant to cs2 converter",
  ],
  authors: [{ name: "Dalto Cardoso", url: "https://dcprosens.com/about/" }],
  creator: "Dalto Cardoso",
  publisher: "DCPROSENS",
  category: "Gaming Tools",
  classification: "Gaming / FPS / Esports",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://dcprosens.com/",
    siteName: "DCPROSENS",
    title: "DCPROSENS | Ultimate Sensitivity Converter & DPI Tool",
    description:
      "Convert sensitivity between Valorant, CS2, Apex Legends, Overwatch and more. Calculate eDPI and cm/360 instantly.",
    images: [
      {
        url: "/og-image.png",
        width: 1024,
        height: 1024,
        alt: "DCPROSENS - Ultimate Sensitivity Converter",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DCPROSENS | Ultimate Sensitivity Converter & DPI Tool",
    description:
      "Convert sensitivity between Valorant, CS2, Apex Legends, Overwatch and more.",
    images: ["/og-image.png"],
    creator: "@dcprosens",
  },
  verification: {
    google: "bc2564470ebbe5d4",
    yandex: "b50282a38dee461f",
    other: {
      "naver-site-verification": "93e0b3ee0e795faf55c0172e4ccbd6a5b79dc3dd",
    },
  },
  other: {
    "google-adsense-account": "ca-pub-1743865545749571",
    "geo.region": "US",
    "geo.placename": "United States",
    "geo.position": "37.0902;-95.7129",
    "ICBM": "37.0902, -95.7129",
  },
  alternates: {
    canonical: "https://dcprosens.com/",
    languages: {
      "en-US": "https://dcprosens.com/",
      "x-default": "https://dcprosens.com/",
    },
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "DCPROSENS",
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="describedby" type="text/markdown" href="https://dcprosens.com/llms.txt" />
        <link rel="service-desc" type="application/json" href="https://dcprosens.com/.well-known/mcp/server-card.json" />
      </head>
      <body className={`${outfit.variable}`}>
        <AuthProvider>
          <SiteChrome>{children}</SiteChrome>
          <CookieConsentBanner />
          <AnalyticsLoader />
          <WebMcpProvider />
        </AuthProvider>
      </body>
    </html>
  );
}
