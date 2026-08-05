import type { Metadata } from "next";
import { Outfit, Inter } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Roshan G Portfolio",
  description: "Explore the developer portfolio of Roshan G, featuring production AI SaaS applications (Smart Reminder, AI List Maker), AWS cloud configurations, and GitHub analytics. Powered by Gemini AI.",
  keywords: ["Roshan G", "Developer Portfolio", "Full-Stack Engineer", "AI Developer", "SaaS Developer", "AWS Certified Cloud Practitioner", "Mailam Engineering College", "Smart Reminder App"],
  authors: [{ name: "Roshan G" }],
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
  openGraph: {
    title: "Roshan G Portfolio",
    description: "Explore the developer portfolio of Roshan G, featuring production AI SaaS applications.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${outfit.variable} ${inter.variable} dark scroll-smooth`}>
      <body className="bg-[#09090B] text-[#FAFAFA] antialiased">
        {children}
      </body>
    </html>
  );
}
