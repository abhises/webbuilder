import { Inter, Outfit, Fira_Code } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const firaCode = Fira_Code({
  variable: "--font-fira-code", subsets: ["latin"],
});

export const metadata = {
  title: "AI Website Studio — Business Site Builder",
  description: "An interactive AI Website Studio built with Next.js and Google's Gemini 2.5 Flash API to instantly generate modern, high-converting business websites.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable} ${firaCode.variable}`}>
      <body>{children}</body>
    </html>
  );
}
