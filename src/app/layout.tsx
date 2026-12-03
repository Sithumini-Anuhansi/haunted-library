import type { Metadata } from "next";
import { Cinzel, Cormorant_Garamond, Inter } from "next/font/google";
import { ViewTransition } from "react";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

/** Display headings. */
const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  display: "swap",
});

/** Serif text: card titles, questions, quotes. */
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

/** Body text and controls. */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Haunted Library",
  description:
    "An AI-powered gothic digital library. Upload PDF books, read them, ask questions, listen aloud, and generate summaries and quizzes.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${cinzel.variable} ${cormorant.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ToastProvider>
          <ViewTransition>{children}</ViewTransition>
        </ToastProvider>
      </body>
    </html>
  );
}
