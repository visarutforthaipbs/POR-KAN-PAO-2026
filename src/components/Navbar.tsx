"use client";

import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { useCartStore } from "@/store/cart";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const totalItems = useCartStore((s) => s.totalItems());
  const openCart = useCartStore((s) => s.openCart);

  const links = [
    { href: "/", label: "หน้าแรก" },
    { href: "/products", label: "สินค้า" },
    { href: "/about", label: "เกี่ยวกับเรา" },
    { href: "/admin", label: "Admin", admin: true },
  ];

  return (
    <nav aria-label="เมนูหลัก" className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-primary-light/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/logo/logo.svg"
              alt="ปอ.การเปา โลโก้"
              width={110}
              height={36}
              priority
              className="h-auto w-16 md:w-20"
            />
            <span className="sr-only">ปอ.การเปา</span>
          </Link>

          {/* Desktop Links — centered */}
          <div className="hidden md:flex items-center gap-8 absolute inset-y-0 left-1/2 -translate-x-1/2">
            {links.filter(l => !l.admin).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className="inline-flex h-full items-center text-dark hover:text-primary transition-colors font-medium"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop Right — Admin + Cart */}
          <div className="hidden md:flex items-center gap-4">
            <Link
              href="/admin"
              className="inline-flex min-h-0 items-center text-xs border border-dark/30 text-dark/60 px-3 py-1 rounded-lg hover:border-dark/60 hover:text-dark transition-colors"
            >
              Admin
            </Link>
            <button
              onClick={openCart}
              aria-label={totalItems > 0 ? `เปิดรถเข็น มี ${totalItems} รายการ` : "เปิดรถเข็น"}
              className="relative p-2 text-dark hover:text-primary transition-colors"
            >
              <ShoppingCart className="w-6 h-6" />
              {totalItems > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center"
                >
                  {totalItems}
                </motion.span>
              )}
            </button>
          </div>

          {/* Mobile toggle */}
          <div className="flex items-center gap-3 md:hidden">
            <button
              onClick={openCart}
              aria-label={totalItems > 0 ? `เปิดรถเข็น มี ${totalItems} รายการ` : "เปิดรถเข็น"}
              className="relative p-2 text-dark hover:text-primary transition-colors"
            >
              <ShoppingCart className="w-6 h-6" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? "ปิดเมนู" : "เปิดเมนู"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              className="p-2 text-dark"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden bg-white border-b border-primary-light/40"
          >
            <div className="px-4 py-3 space-y-2">
              {links.filter(l => !l.admin).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block py-2 text-dark hover:text-primary font-medium"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-xs border border-dark/30 text-dark/60 px-3 rounded-lg w-fit hover:border-dark/60 hover:text-dark transition-colors"
              >
                Admin
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
