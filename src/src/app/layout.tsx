import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SafeBrowse - متصفح آمن وخاص",
  description: "متصفح خفيف الوزن يدعم خصوصية المستخدم مع حظر المتتبعات والكوكيز وحماية البصمة الرقمية",
  keywords: ["متصفح", "خصوصية", "أمان", "حظر المتتبعات", "SafeBrowse"],
  authors: [{ name: "SafeBrowse Team" }],
  icons: {
    icon: "/browser-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground overflow-hidden`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
