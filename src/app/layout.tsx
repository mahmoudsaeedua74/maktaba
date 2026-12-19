import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

const ibm = IBM_Plex_Sans_Arabic({
  variable: "--font-ibm",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "المكتبة",
  description: "مكتبة بسيطة للعناوين والشروحات والملفات",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${ibm.variable} h-full antialiased`}>
      <body className="min-h-full bg-white font-sans text-black">{children}</body>
    </html>
  );
}
