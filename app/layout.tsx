import type { Metadata } from "next";
import { Roboto_Mono } from "next/font/google";
import "./globals.css";

const robotoMono = Roboto_Mono({
  variable: "--font-roboto-mono",
  subsets: ["latin"],
});

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: {
    default: "Flash Cards",
    template: "%s | Flash Cards",
  },
  description:
    "Learn topics from question and answer flash cards, or quiz yourself on them in random order.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${robotoMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
