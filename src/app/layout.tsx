import type { Metadata } from "next";
import "./globals.css";
import { AppProviders } from "@/components/providers/app-providers";

export const metadata: Metadata = {
  metadataBase: new URL("https://fairwayforgood.vercel.app"),
  title: {
    default: "Fairway for Good",
    template: "%s | Fairway for Good",
  },
  description:
    "A charity-first golf subscription platform where every score supports a cause and every month unlocks a new draw.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full scroll-smooth">
      <body className="min-h-full bg-[var(--color-ink)] font-sans text-[var(--color-paper)] antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
