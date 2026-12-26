import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  title: "RepCircle — Every Rep Moves You Forward",
  description:
    "AI-powered social fitness companion for beginners. No pressure, just progress.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#050706",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={manrope.variable}>
      <body className="font-sans bg-[#050706] text-[#F4F7F2] antialiased selection:bg-[#B7FF00] selection:text-[#101800]">
        <div className="min-h-screen w-full flex justify-center bg-[#020302]">
          <div className="relative w-full max-w-[400px] min-h-screen bg-[#050706] sm:border-x sm:border-white/[0.08] shadow-2xl overflow-x-hidden">
            <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[400px] h-72 rep-glow-top z-0" />
            <div className="relative z-10 min-h-screen flex flex-col">
              {children}
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
