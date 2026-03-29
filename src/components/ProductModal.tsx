"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, ShoppingCart } from "lucide-react";
import { type Product, parseImageUrls } from "@/lib/supabase";
import { useCartStore } from "@/store/cart";

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
}

export default function ProductModal({ product, onClose }: ProductModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const prevProductId = useRef(product?.id);

  const images = product ? parseImageUrls(product.image_url) : [];

  // Reset index when product changes
  if (product?.id !== prevProductId.current) {
    prevProductId.current = product?.id;
    if (currentIndex !== 0) setCurrentIndex(0);
  }

  const goNext = useCallback(() => {
    setCurrentIndex((i) => (i + 1) % images.length);
  }, [images.length]);

  const goPrev = useCallback(() => {
    setCurrentIndex((i) => (i - 1 + images.length) % images.length);
  }, [images.length]);

  // Keyboard navigation
  useEffect(() => {
    if (!product) return;

    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && images.length > 1) goNext();
      if (e.key === "ArrowLeft" && images.length > 1) goPrev();
    }

    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [product, images.length, onClose, goNext, goPrev]);

  // Lock body scroll
  useEffect(() => {
    if (product) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [product]);

  function handleAdd() {
    if (!product || product.stock_quantity === 0) return;
    addItem(product);
    openCart();
    onClose();
  }

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-dark/60 backdrop-blur-sm" />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white rounded-2xl overflow-hidden max-w-3xl w-full max-h-[90vh] flex flex-col md:flex-row shadow-2xl"
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-3 right-3 z-10 bg-dark/50 hover:bg-dark/70 text-white rounded-full p-1.5 transition-colors"
              aria-label="ปิด"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Image section */}
            <div className="relative md:w-1/2 h-56 sm:h-72 md:h-auto bg-primary-light/10 shrink-0">
              {images.length > 0 ? (
                <>
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={currentIndex}
                      src={images[currentIndex]}
                      alt={`${product.name_th} ${currentIndex + 1}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="w-full h-full object-cover"
                    />
                  </AnimatePresence>

                  {/* Nav arrows */}
                  {images.length > 1 && (
                    <>
                      <button
                        onClick={goPrev}
                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-dark rounded-full p-1.5 transition-colors shadow-sm"
                        aria-label="รูปก่อนหน้า"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        onClick={goNext}
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-dark rounded-full p-1.5 transition-colors shadow-sm"
                        aria-label="รูปถัดไป"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}

                  {/* Dots */}
                  {images.length > 1 && (
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                      {images.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setCurrentIndex(i)}
                          className={`w-2 h-2 rounded-full transition-colors ${
                            i === currentIndex
                              ? "bg-primary"
                              : "bg-white/70 hover:bg-white"
                          }`}
                          aria-label={`รูปที่ ${i + 1}`}
                        />
                      ))}
                    </div>
                  )}

                  {/* Counter */}
                  {images.length > 1 && (
                    <span className="absolute top-3 left-3 bg-dark/50 text-white text-xs px-2 py-1 rounded-full">
                      {currentIndex + 1}/{images.length}
                    </span>
                  )}
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-7xl">🥟</span>
                </div>
              )}

              {/* Thumbnails — hidden on mobile to save space */}
              {images.length > 1 && (
                <div className="hidden md:flex absolute bottom-10 left-1/2 -translate-x-1/2 gap-1.5">
                  {images.map((url, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentIndex(i)}
                      className={`w-10 h-10 rounded-lg overflow-hidden border-2 transition-colors ${
                        i === currentIndex
                          ? "border-primary"
                          : "border-white/50 hover:border-white"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={`thumbnail ${i + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details section */}
            <div className="md:w-1/2 p-4 sm:p-6 md:p-8 flex flex-col overflow-y-auto">
              <span className="text-xs font-medium text-dark/50 uppercase tracking-wide mb-1">
                {product.category}
              </span>

              <h2 className="text-lg sm:text-xl font-bold text-dark mb-2">
                {product.name_th}
              </h2>

              <p className="text-sm text-dark/60 leading-relaxed mb-4 md:mb-6 flex-1">
                {product.description_th}
              </p>

              <div className="border-t border-primary-light/30 pt-4 mt-auto">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-xl sm:text-2xl font-bold text-primary">
                      ฿{Number(product.price).toLocaleString()}
                    </span>
                    {product.stock_quantity > 0 ? (
                      <p className="text-xs text-green-700 mt-0.5">
                        มีสินค้า ({product.stock_quantity} ชิ้น)
                      </p>
                    ) : (
                      <p className="text-xs text-red-600 mt-0.5">สินค้าหมด</p>
                    )}
                  </div>
                  <button
                    onClick={handleAdd}
                    disabled={product.stock_quantity === 0}
                    className="flex items-center gap-2 px-4 sm:px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-full hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span className="hidden sm:inline">เพิ่มลงตะกร้า</span>
                    <span className="sm:hidden">เพิ่ม</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
