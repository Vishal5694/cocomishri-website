import type { Metadata, Viewport } from "next";
import { Fraunces, Nunito_Sans } from "next/font/google";
import { siteConfig } from "@/lib/site-config";
import { PanelProvider } from "@/lib/ui/PanelContext";
import { DepartmentProvider } from "@/lib/department/DepartmentContext";
import { SiteChrome } from "@/components/layout/SiteChrome";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "opsz"],
  display: "swap",
});

const nunitoSans = Nunito_Sans({
  variable: "--font-nunito-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.tagline,
};

export const viewport: Viewport = {
  themeColor: "#FCF8F2",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${nunitoSans.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-cream-50 text-cocoa-900">
        <PanelProvider>
          <DepartmentProvider>
            <SiteChrome>{children}</SiteChrome>
          </DepartmentProvider>
        </PanelProvider>
      </body>
    </html>
  );
}
