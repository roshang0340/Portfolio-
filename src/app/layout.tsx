import type { Metadata } from "next";
import { Cinzel, Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-gypsy",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://portfolioforroshang.netlify.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Roshan G — Portfolio",
  description:
    "Explore Roshan G's full-stack applications, AI experiments, professional experience and selected projects.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Roshan G — Portfolio",
    description: "Selected projects, experience and experiments.",
    type: "website",
    url: siteUrl,
  },
  robots: { index: true, follow: true },
  icons: {
    icon: [{ url: "/favicon.svg?v=4", type: "image/svg+xml" }],
    shortcut: "/favicon.svg?v=4",
    apple: "/favicon.svg?v=4",
  },
};

const introGuardScript = `
(function(){
  try {
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
      document.documentElement.dataset.introPending = "1";
      window.setTimeout(function(){ delete document.documentElement.dataset.introPending; }, 2500);
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${cinzel.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introGuardScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
