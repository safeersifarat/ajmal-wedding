import type { Metadata } from "next";
import {
  Amiri,
  Cormorant_Garamond,
  Great_Vibes,
  Pinyon_Script,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
});

const script = Great_Vibes({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-script",
});

const calligraphic = Pinyon_Script({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-calligraphic",
});

const arabic = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-arabic",
});

export const metadata: Metadata = {
  title: "Reception of Ajmal Fayad & Sulthana Younas",
  description:
    "Bismillah ir-Rahman ir-Rahim. You are warmly invited to the Wedding Reception of Ajmal Fayad and Sulthana Younas on Monday, 28 December 2026 (5:00 PM – 7:30 PM) at Thanima Auditorium, Puthucode.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${serif.variable} ${sans.variable} ${script.variable} ${calligraphic.variable} ${arabic.variable} h-full scroll-smooth antialiased`}
    >
      <head>
        <link
          rel="preload"
          as="video"
          href="/videos/couple-story.mp4"
          type="video/mp4"
        />
      </head>
      <body className="min-h-full bg-[var(--ivory)] text-[var(--ink)] font-sans selection:bg-[var(--gold)]/25 selection:text-[var(--emerald-deep)]">
        {children}
      </body>
    </html>
  );
}
