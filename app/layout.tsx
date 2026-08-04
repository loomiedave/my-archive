import type { Metadata, Viewport } from "next";
import "./globals.css";
import NextTopLoader from "nextjs-toploader";
import { Geist, Geist_Mono } from 'next/font/google'
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeColorUpdater } from "@/components/theme-color-updater";
import { AccountProvider } from "@/lib/context/AccountContext";
import { AccountGate } from "@/components/AccountGate";

const geistSans = Geist({
  subsets: ['latin'],
  variable: '--font-sans',
})
const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
})

export const metadata: Metadata = {
  title: "Pre - Trader",
  description: "Trading Journal - Build your trading edge",
  icons: {
    icon: [
      { url: "/manico.png", sizes: "192x192", type: "image/png" },
      { url: "/manico2.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/manico.png",
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}>

        <body className="antialiased bg-background text-foreground font-mono">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          enableColorScheme
          disableTransitionOnChange
        >
          <ThemeColorUpdater />
          <NextTopLoader
            color="#4f7cff"
            height={4}
            showSpinner={true}
            crawl={true}
            crawlSpeed={200}
            speed={400}
            shadow="0 0 10px #4f7cff, 0 0 5px #4f7cff"
            zIndex={9999}
          />
          <AccountProvider>
            <AccountGate>{children}</AccountGate>
          </AccountProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
