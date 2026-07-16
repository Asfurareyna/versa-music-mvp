import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Versa — Make a song from a sentence",
  description: "Describe what you want and get an original song in about a minute.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
