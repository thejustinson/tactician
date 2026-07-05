import type { Metadata, Viewport } from "next";
import { Advent_Pro } from "next/font/google";
import "./globals.css";

const adventPro = Advent_Pro({
  variable: "--font-advent-pro",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Tactician - Chess Platform",
  description: "A premium chess platform built for high-stakes competition.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#272626",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${adventPro.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        {children}
      </body>
    </html>
  );
}

