import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  applicationName: "MoneyLeak",
  title: {
    default: "MoneyLeak — анализ расходов и финансовых утечек",
    template: "%s · MoneyLeak",
  },
  description: "Приложение для анализа расходов, финансовых утечек и целей накопления.",
  manifest: "/manifest.json",
  openGraph: {
    title: "MoneyLeak — анализ расходов и финансовых утечек",
    description: "Мобильное PWA-приложение для расходов, целей, челленджей и финансового разбора месяца.",
    url: "/",
    siteName: "MoneyLeak",
    locale: "ru_RU",
    type: "website",
    images: [{ url: "/icons/icon-512.svg", width: 512, height: 512, alt: "MoneyLeak" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "MoneyLeak",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.svg", sizes: "192x192", type: "image/svg+xml" },
      { url: "/icons/icon-512.svg", sizes: "512x512", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icons/icon-192.svg", sizes: "192x192", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#b8f34b",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru" data-scroll-behavior="smooth"><body>{children}</body></html>;
}
