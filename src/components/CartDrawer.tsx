"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { formatPrice, getFirstImageUrl } from "@/lib/supabase";
import Link from "next/link";

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, totalPrice } =
    useCartStore();

  const drawerRef = useRef<HTMLDivElement>(null);

  // Focus trap + Escape-to-close
  useEffect(() => {
    if (!isOpen) return;

    const drawer = drawerRef.current;
    if (!drawer) return;

    const previousFocus = document.activeElement as HTMLElement | null;

    // Focus the close button on open
    const closeBtn = drawer.querySelector<HTMLElement>('button[aria-label="ปิดรถเข็น"]');
    (closeBtn ?? drawer.querySelectorAll<HTMLElement>(FOCUSABLE)[0])?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        closeCart();
        return;
      }
      if (e.key !== "Tab") return;

      const focusable = Array.from(drawer!.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus();
    };
  }, [isOpen, closeCart]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-black/40 z-50"
          />

          {/* Drawer */}
          <motion.div
            ref={drawerRef}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            role="dialog"
            aria-modal="true"
            aria-label="รถเข็นสินค้า"
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-50 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-primary-light/30">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-bold text-dark">รถเข็น</h2>
              </div>
              <button
                onClick={closeCart}
                aria-label="ปิดรถเข็น"
                className="p-2 hover:bg-primary-light/20 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-dark" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-dark/50 gap-4">
                  <ShoppingBag className="w-16 h-16 text-primary-light" />
                  <div className="text-center">
                    <p className="text-lg font-semibold text-dark">รถเข็นว่างเปล่า</p>
                    <p className="text-sm mt-1">เพิ่มสินค้าแล้วกลับมาที่นี่</p>
                  </div>
                  <Link
                    href="/products"
                    onClick={closeCart}
                    className="mt-2 inline-block px-6 py-2 bg-primary text-white text-sm font-semibold rounded-full hover:bg-primary/90 transition-colors"
                  >
                    เลือกซื้อสินค้า
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <motion.div
                      key={item.product.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex gap-4 p-3 bg-primary-light/10 rounded-2xl"
                    >
                      <div className="w-20 h-20 bg-primary-light/30 rounded-xl overflow-hidden flex items-center justify-center text-3xl shrink-0">
                        {getFirstImageUrl(item.product.image_url) ? (
                          <img
                            src={getFirstImageUrl(item.product.image_url)!}
                            alt={item.product.name_th}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span>🥟</span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-dark text-sm truncate">
                          {item.product.name_th}
                        </h3>
                        <p className="text-primary font-bold text-sm mt-1">
                          {formatPrice(item.product.price)}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity - 1)
                            }
                            aria-label={`ลดจำนวน ${item.product.name_th}`}
                            className="w-7 h-7 rounded-full bg-white border border-primary-light flex items-center justify-center hover:bg-primary-light/20 transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-sm font-medium w-6 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity + 1)
                            }
                            aria-label={`เพิ่มจำนวน ${item.product.name_th}`}
                            className="w-7 h-7 rounded-full bg-white border border-primary-light flex items-center justify-center hover:bg-primary-light/20 transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <button
                        onClick={() => removeItem(item.product.id)}
                        aria-label={`ลบ ${item.product.name_th} ออกจากรถเข็น`}
                        className="self-start p-1 hover:bg-red-100 rounded-full transition-colors"
                      >
                        <X className="w-4 h-4 text-red-400" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-primary-light/30 px-6 py-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-dark">ยอดรวม</span>
                  <span className="text-xl font-bold text-primary">
                    {formatPrice(totalPrice())}
                  </span>
                </div>
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="block w-full text-center bg-primary text-white py-3 rounded-2xl font-semibold hover:bg-primary/90 transition-colors"
                >
                  สั่งซื้อสินค้า
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
