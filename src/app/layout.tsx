import type { Metadata } from "next";
import { Geist, Poppins } from "next/font/google";
import "./globals.css";
import { Suspense } from "react";
import Providers from "@/components/providers";
import DemoChrome from "@/components/demo/demo-chrome";

// Brand fonts: swap these for the live site's fonts.
const display = Poppins({ variable: "--font-display-src", subsets: ["latin"], weight: ["600", "700", "800"] });
const body = Geist({ variable: "--font-body-src", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "JamWendy Burgers (concept)", template: "%s · JamWendy Burgers" },
  description: "Student concept project for the UTech AI in Business Symposium.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Providers>
          <Suspense fallback={null}>
            <DemoChrome />
          </Suspense>
          {children}
        </Providers>
      </body>
    </html>
  );
}
