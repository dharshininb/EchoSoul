import type { Metadata, Viewport } from "next";
import "./globals.css";
import { EchoSoulProvider } from "@/components/providers/EchoSoulProvider";

export const metadata: Metadata = {
  title: "EchoSoul ♡ — Your Feelings. Your Story. Your Safe Space.",
  description:
    "An AI-powered emotional companion, personal diary, mood tracker, and self-discovery sanctuary featuring Lumi.",
  icons: {
    icon: "/images/lumi-avatar.jpg",
  },
};

export const viewport: Viewport = {
  themeColor: "#FFF8EF",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Nunito:wght@500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased selection:bg-[#F6B6C8]/45 selection:text-[#3A2E39]">
        <EchoSoulProvider>{children}</EchoSoulProvider>
      </body>
    </html>
  );
}
