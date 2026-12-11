import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Poppins } from "next/font/google";
import "./globals.css";
import Providers from "@/components/providers";
import Header from "@/components/header";
import Footer from "@/components/footer";
import ChatWidget from "@/components/chat-widget";

// Brand fonts: swap these for the live site's fonts.
const display = Poppins({ variable: "--font-display-src", subsets: ["latin"], weight: ["600", "700", "800"] });
const body = Geist({ variable: "--font-body-src", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Wendy's Jamaica (concept)",
  description: "Student concept project for the UTech AI in Business Symposium.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <Suspense fallback={null}>
            <ChatWidget />
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}
