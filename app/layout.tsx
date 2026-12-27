import type { Metadata } from "next";
import { Noto_Serif_Bengali } from "next/font/google";
import "./globals.css";

const notoSerifBengali = Noto_Serif_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-serif-bengali",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PATHAGAR — A World of Knowledge | অনলাইন লাইব্রেরি",
  description:
    "PATHAGAR অনলাইন ডিজিটাল লাইব্রেরি — আপনার পছন্দের বই খুঁজুন, পড়ুন এবং সংরক্ষণ করুন।",
  icons: {
    icon: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" className={notoSerifBengali.variable}>
      <body
        className={`${notoSerifBengali.className} bg-slate-50 text-slate-900 antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
