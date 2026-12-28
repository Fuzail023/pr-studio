import type { Metadata } from "next";
import { Cinzel, Plus_Jakarta_Sans } from "next/font/google";
import SiteChrome from "./SiteChrome";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Turkish Drama Subtitles | PR Studio",
  description: "Download Urdu and English subtitles (.srt) for Turkish historical and action dramas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${jakarta.variable} ${cinzel.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col selection:bg-amber-400/30 selection:text-amber-100">
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
