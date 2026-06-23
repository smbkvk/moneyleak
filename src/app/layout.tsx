import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MoneyLeak — Узнайте, куда исчезают ваши деньги",
  description: "Контролируйте расходы, находите денежные утечки и формируйте полезные финансовые привычки.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru" data-scroll-behavior="smooth"><body>{children}</body></html>;
}
