// app/layout.tsx
import "./globals.css";
import type { Metadata } from "next";
import Footer from "./components/Footer";
import { ReduxProvider } from "../lib/redux/provider";

export const metadata: Metadata = {
  title: "One Electronics",
  description: "Precision electronics built to endure and inspire.",
  icons: {
    icon: '/main logo.svg',
    apple: '/main logo.svg',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-white text-[#191919] antialiased">
        <ReduxProvider>
          <div id="top" />
          {children}
          <Footer />
        </ReduxProvider>
      </body>
    </html>
  );
}
