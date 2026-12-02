import type { Metadata } from "next";
import classNames from "classnames";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Neil Kumar - ElevenLabs - VoiceSync",
  description:
    "Turn a script into speech with ElevenLabs and follow along with word-by-word captions.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={classNames(
          inter.variable,
          "bg-background font-sans text-white antialiased",
        )}
      >
        {children}
      </body>
    </html>
  );
}
