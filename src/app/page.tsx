"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ShoppingCart, Package } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { supabase, type Product, getFirstImageUrl, formatPrice } from "@/lib/supabase";
import { useCartStore } from "@/store/cart";
import ProductModal from "@/components/ProductModal";

const fallbackMerch: Product[] = [
  {
    id: "6",
    name_th: "เสื้อยืด ปอ.การเปา",
    price: 350,
    category: "merchandise",
    stock_quantity: 25,
    image_url: "",
    description_th: "เสื้อยืดคอกลม ผ้าคอตตอน 100% พิมพ์ลายปอ.การเปา",
  },
  {
    id: "7",
    name_th: "กระเป๋าผ้า ปอ.การเปา",
    price: 199,
    category: "merchandise",
    stock_quantity: 10,
    image_url: "",
    description_th: "กระเป๋าผ้าแคนวาส ลายน่ารัก ใส่ของได้เยอะ",
  },
  {
    id: "8",
    name_th: "หมวกแก๊ป ปอ.การเปา",
    price: 250,
    category: "merchandise",
    stock_quantity: 10,
    image_url: "",
    description_th: "หมวกแก๊ปปักลาย สีเขียวเข้ม",
  },
];

/** Skeleton card shown while merchandise data is loading */
function MerchSkeleton() {
  return (
    <div className="border border-primary-light/20 rounded-xl overflow-hidden animate-pulse">
      <div className="h-48 bg-primary-light/20" />
      <div className="p-5 space-y-3">
        <div className="h-4 bg-primary-light/20 rounded w-3/4" />
        <div className="h-3 bg-primary-light/20 rounded w-full" />
        <div className="h-3 bg-primary-light/20 rounded w-2/3" />
        <div className="flex items-center justify-between mt-2">
          <div className="h-5 bg-primary-light/20 rounded w-16" />
          <div className="h-8 bg-primary-light/20 rounded-full w-20" />
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [merch, setMerch] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);

  useEffect(() => {
    async function load() {
      try {
        const { data } = await supabase
          .from("products")
          .select("*")
          .eq("category", "merchandise")
          .limit(4);
        setMerch(data && data.length > 0 ? (data as Product[]) : fallbackMerch);
      } catch {
        setMerch(fallbackMerch);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function handleAdd(product: Product) {
    addItem(product);
    openCart();
  }

  return (
    <>
      {/* Hero Section */}
      <section className="relative min-h-[60vh] sm:min-h-[78vh] overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/image/hero-1.png"
            alt="ซาลาเปาและสินค้าไลฟ์สไตล์ของปอ.การเปา"
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
        </div>
        <div className="absolute inset-0 bg-dark/30" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-24 lg:py-28 flex items-center min-h-[60vh] sm:min-h-[78vh]">
          <div className="max-w-xl">
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-3xl font-bold leading-tight text-white md:text-5xl"
            >
              ความสุขที่
              <br />
              <span className="text-primary-light">นุ่มนิ่ม</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="mt-4 text-base leading-relaxed text-white/75 md:text-lg"
            >
              แป้งนุ่มฟู ไส้แน่น หวานน้อย จากดอยสะเก็ด เชียงใหม่
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-8 flex flex-col gap-3 sm:flex-row"
            >
              <Link
                href="/products"
                className="inline-block px-8 py-3 bg-primary text-white text-sm font-semibold rounded-full hover:bg-primary/90 transition-colors text-center"
              >
                เลือกซื้อสินค้า
              </Link>
              <Link
                href="/about"
                className="inline-block px-8 py-3 border border-white/50 text-white text-sm font-semibold rounded-full hover:bg-white/10 transition-colors text-center"
              >
                ทำความรู้จักเรา
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Merchandise Section */}
      <section className="relative py-20 bg-white overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.04] bg-repeat"
          style={{ backgroundImage: "url('/pattern.svg')", backgroundSize: "340px" }}
          aria-hidden="true"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-xl font-semibold text-dark tracking-wide"
            >
              ไอเทมจาก <span className="text-primary">ปอ.การเปา</span>
            </motion.h2>
            <Link
              href="/products"
              className="text-sm text-primary hover:text-primary/80 transition-colors"
            >
              ดูทั้งหมด →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading
              ? [...Array(3)].map((_, i) => <MerchSkeleton key={i} />)
              : merch.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="border border-primary-light/40 rounded-xl overflow-hidden hover:border-primary/40 transition-colors cursor-pointer"
                    onClick={() => setSelectedProduct(item)}
                  >
                    <div className="relative h-48 bg-primary-light/10 flex items-center justify-center overflow-hidden">
                      {getFirstImageUrl(item.image_url) ? (
                        <img
                          src={getFirstImageUrl(item.image_url)!}
                          alt={item.name_th}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-5xl">👕</span>
                      )}
                      {/* Stock badge — unified with products page */}
                      {item.stock_quantity === 0 && (
                        <span className="absolute top-2 right-2 text-xs font-medium px-2 py-0.5 rounded-full bg-(--color-stock-out-bg) text-(--color-stock-out-text)">
                          สินค้าหมด
                        </span>
                      )}
                    </div>
                    <div className="p-5">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="text-base font-semibold text-dark">
                          {item.name_th}
                        </h3>
                        {item.stock_quantity > 0 && (
                          <span className="flex items-center gap-1 text-xs font-medium text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                            <Package className="w-3 h-3" />
                            มีสินค้า
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-dark/50 mb-3 line-clamp-2">
                        {item.description_th}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-primary">
                          {formatPrice(Number(item.price))}
                        </span>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleAdd(item); }}
                          disabled={item.stock_quantity === 0}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white text-sm font-semibold rounded-full hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <ShoppingCart className="w-4 h-4" />
                          เพิ่ม
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 border-t border-primary-light/30">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-2xl font-bold text-dark mb-3"
          >
            พร้อมลิ้มรสความอร่อย?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-dark/55 mb-8"
          >
            สั่งซาลาเปาสดใหม่ หรือเลือกช้อปไอเทมสุดเท่จากปอ.การเปา
          </motion.p>
          <Link
            href="/products"
            className="inline-block px-8 py-3 bg-primary text-white font-semibold rounded-full hover:bg-primary/90 transition-colors"
          >
            ดูสินค้าทั้งหมด
          </Link>
        </div>
      </section>

      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </>
  );
}
