import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from 'react-hot-toast';
import { Analytics } from "@vercel/analytics/react"
import "./globals.css";
import Providers from "./providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL('https://internstack.com.ng'),
  title: {
    default: "Intern Stack | Build your career, layer by layer.",
    template: "%s | Intern Stack",
  },
  description: "Intern Stack is the ultimate engine for Nigerian students to master their SIWES journey.",
  keywords: ["siwes", "internship", "career", "students", "jobs", "tech jobs", "intern stack", "nigeria pre-internship", "itf"],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: "Intern Stack | Build your career, layer by layer.",
    description: "Intern Stack is the ultimate engine for Nigerian students to master their SIWES journey.",
    url: "https://internstack.com.ng",
    siteName: "Intern Stack",
    images: [
      {
        url: "/icon.png",
        width: 800,
        height: 600,
        alt: "Intern Stack Logo",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Intern Stack | Build your career, layer by layer.",
    description: "Intern Stack is the ultimate engine for Nigerian students to master their SIWES journey.",
    images: ["/icon.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body>
        <Providers>
          {children}
        </Providers>
        <Analytics />
        <Toaster
          position="top-center"
          toastOptions={{
            className: "!rounded-xl !border !border-line !bg-card !px-4 !py-3 !text-sm !text-fg-heading !shadow-pop",
            success: { iconTheme: { primary: "var(--success-500)", secondary: "white" } },
            error: { iconTheme: { primary: "var(--error-500)", secondary: "white" } },
          }}
        />
      </body>
    </html>
  );
}
