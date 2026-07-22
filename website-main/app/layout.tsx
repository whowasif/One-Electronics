// app/layout.tsx
import "./globals.css";
import type { Metadata } from "next";
import { Suspense } from "react";
import Footer from "./components/Footer";
import WhatsappChat from "./components/WhatsappChat";
import { ReduxProvider } from "../lib/redux/provider";
import AnalyticsScripts from "./components/AnalyticsScripts";
import AnalyticsTracker from "./components/AnalyticsTracker";

export const metadata: Metadata = {
  title: "One Electronics",
  description: "Precision electronics built to endure and inspire.",
  icons: {
    icon: '/main logo.svg',
    apple: '/main logo.svg',
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-white text-[#191919] antialiased w-full overflow-x-hidden">
        <ReduxProvider>
          <AnalyticsScripts />
          <Suspense fallback={null}>
            <AnalyticsTracker />
          </Suspense>
          <div id="top" />
          {children}
          <WhatsappChat />
          <Footer />
        </ReduxProvider>
      </body>
    </html>
  );
}
