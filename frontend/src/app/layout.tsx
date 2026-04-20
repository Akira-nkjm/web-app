import type { Metadata } from "next";
import { Fraunces, Inter, JetBrains_Mono, Geist } from "next/font/google";

import "./globals.css";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

interface Props {
  children: React.ReactNode;
}

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "Neural Playground Dashboard",
  description:
    "Interactive neural network playground running fully in the browser.",
};

const RootLayout = ({ children }: Readonly<Props>) => {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body
        className={`${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable}`}
      >
        {children}
      </body>
    </html>
  );
};

export default RootLayout;
