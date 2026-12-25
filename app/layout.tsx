import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";
import NextTopLoader from "nextjs-toploader";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeColorUpdater } from "@/components/theme-color-updater";


export const metadata: Metadata = {
  title: "My Archive",
  description: "Your personal documents and money",
  icons: {
    icon: [
      { url: "/logo192.png", sizes: "192x192", type: "image/png" },
      { url: "/logo512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/applelogo.png",
  },
  manifest: "/manifest.json",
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
    <html lang="en" suppressHydrationWarning>

        <body className="antialiased bg-background text-foreground font-sans">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          enableColorScheme
          disableTransitionOnChange
        >
          <ThemeColorUpdater />
          <NextTopLoader
            color="#d4a843"
            height={4}
            showSpinner={true}
            crawl={true}
            crawlSpeed={200}
            speed={400}
            shadow="0 0 10px #d4a843, 0 0 5px #d4a843"
            zIndex={9999}
          />
            {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
