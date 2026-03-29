import type { Metadata } from "next";
import { Krub } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import Providers from "@/components/Providers";

const krub = Krub({
  subsets: ["latin", "thai"],
  weight: ["200", "300", "400", "500", "600", "700"],
  variable: "--font-krub",
});

export const metadata: Metadata = {
  title: "ปอ.การเปา | ซาลาเปาปั้นเอง นึ่งสดใหม่ทุกวัน",
  description:
    "ซาลาเปาพรีเมียม แป้งนุ่มฟู ไส้แน่น หวานน้อย จากดอยสะเก็ด เชียงใหม่",
  icons: {
    icon: "/logo/favicon.svg",
    shortcut: "/logo/favicon.svg",
    apple: "/logo/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" data-scroll-behavior="smooth" className={`${krub.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <Providers>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-100 focus:bg-white focus:text-dark focus:px-4 focus:py-2 focus:rounded-xl"
          >
            ข้ามไปยังเนื้อหาหลัก
          </a>
          <Navbar />
          <main id="main-content" className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
        </Providers>
      </body>
    </html>
  );
}
