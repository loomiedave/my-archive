// theme-color-updater.tsx
"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";

const LIGHT = "#f9f8f5";
const DARK = "#0b111e";

export function ThemeColorUpdater() {
  const { resolvedTheme } = useTheme();
  const pathname = usePathname();

  useEffect(() => {
    const color = resolvedTheme === "dark" ? DARK : LIGHT;

    // Remove any media-gated tags Next may have re-inserted on this navigation
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((el) => el.remove());

    const meta = document.createElement("meta");
    meta.setAttribute("name", "theme-color");
    meta.setAttribute("content", color);
    document.head.appendChild(meta);
  }, [resolvedTheme, pathname]);

  return null;
}
