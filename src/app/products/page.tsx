"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ShoppingCart, Package } from "lucide-react";
import { supabase, type Product, getFirstImageUrl, formatPrice } from "@/lib/supabase";
import { useCartStore } from "@/store/cart";
import ProductModal from "@/components/ProductModal";

const categories = [
  { key: "all", label: "ทั้งหมด" },
  { key: "ซาลาเปาอุ่นร้อน", label: "ซาลาเปาอุ่นร้อน" },
  { key: "เซ็ตแช่แข็ง", label: "เซ็ตแช่แข็ง" },
  { key: "merchandise", label: "Merchandise" },
];

const sampleProducts: Product[] = [
  {
    id: "1",
    name_th: "ซาลาเปาไส้หมูสับ",
    price: 15,
    category: "ซาลาเปาอุ่นร้อน",
    stock_quantity: 50,
    image_url: "",
    description_th: "ไส้หมูสับเครื่องเทศสูตรพิเศษ แป้งนุ่มฟู",
  },
  {
    id: "2",
    name_th: "ซาลาเปาไส้ครีมคัสตาร์ด",
    price: 18,
    category: "ซาลาเปาอุ่นร้อน",
    stock_quantity: 30,
    image_url: "",
    description_th: "ครีมคัสตาร์ดหวานน้อย เข้มข้น นุ่มละมุน",
  },
  {
    id: "3",
    name_th: "ซาลาเปาไส้ถั่วแดง",
    price: 15,
    category: "ซาลาเปาอุ่นร้อน",
    stock_quantity: 40,
    image_url: "",
    description_th: "ไส้ถั่วแดงกวนสูตรโบราณ หวานน้อย",
  },
  {
    id: "4",
    name_th: "เซ็ตซาลาเปารวมมิตร 6 ลูก",
    price: 89,
    category: "เซ็ตแช่แข็ง",
    stock_quantity: 20,
    image_url: "",
    description_th: "รวม 3 ไส้ยอดนิยม ไส้ละ 2 ลูก แช่แข็งพร้อมนึ่ง",
  },
  {
    id: "5",
    name_th: "เซ็ตซาลาเปา 12 ลูก",
    price: 159,
    category: "เซ็ตแช่แข็ง",
    stock_quantity: 15,
    image_url: "",
    description_th: "เซ็ตใหญ่สุดคุ้ม เลือกไส้ได้ แช่แข็งส่งทั่วไทย",
  },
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
    stock_quantity: 0,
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

const categoryEmoji: Record<string, string> = {
  "ซาลาเปาอุ่นร้อน": "🥟",
  "เซ็ตแช่แข็ง": "🧊",
  merchandise: "👕",
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);

  function normalizeProducts(items: Product[]) {
    return items.map((item) => ({
      ...item,
      price: Number(item.price ?? 0),
      stock_quantity: Number(item.stock_quantity ?? 0),
      image_url: item.image_url ?? "",
      description_th: item.description_th ?? "",
    }));
  }

  async function fetchProducts() {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("category");

      if (error || !data || data.length === 0) {
        setUsingFallback(true);
        setProducts(sampleProducts);
      } else {
        setUsingFallback(false);
        setProducts(normalizeProducts(data as Product[]));
      }
    } catch {
      setUsingFallback(true);
      setProducts(sampleProducts);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (usingFallback) {
      return;
    }

    const channel = supabase
      .channel("products-live-updates")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "products" },
        () => {
          fetchProducts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [usingFallback]);

  const filtered =
    activeCategory === "all"
      ? products
      : products.filter((p) => p.category === activeCategory);

  function handleAddToCart(product: Product) {
    addItem(product);
    openCart();
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <section className="border-b border-primary-light/30 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-bold text-dark"
          >
            สินค้า<span className="text-primary">ทั้งหมด</span>
          </motion.h1>
          <p className="mt-1 text-sm text-dark/50">
            เลือกซื้อซาลาเปาสดใหม่ & ไลฟ์สไตล์ไอเทม
          </p>
        </div>
      </section>

      {/* Category Filters — scrollable on mobile with no overflow clip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setActiveCategory(cat.key)}
              className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeCategory === cat.key
                  ? "bg-primary text-white"
                  : "border border-primary-light/50 text-dark/70 hover:border-primary hover:text-primary"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="bg-primary-light/10 rounded-2xl h-80 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white border border-primary-light/30 rounded-xl overflow-hidden hover:border-primary/40 transition-colors cursor-pointer"
                onClick={() => setSelectedProduct(product)}
              >
                {/* Product Image */}
                <div className="h-48 bg-primary-light/10 flex items-center justify-center overflow-hidden">
                  {getFirstImageUrl(product.image_url) ? (
                    <img
                      src={getFirstImageUrl(product.image_url)!}
                      alt={product.name_th}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-6xl">
                      {categoryEmoji[product.category] || "🥟"}
                    </span>
                  )}
                </div>

                <div className="p-5">
                  {/* Stock badge */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-dark/50 uppercase tracking-wide">
                      {product.category}
                    </span>
                    {product.stock_quantity > 0 ? (
                      <span className="flex items-center gap-1 text-xs font-medium text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                        <Package className="w-3 h-3" />
                        มีสินค้า
                      </span>
                    ) : (
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-(--color-stock-out-bg) text-(--color-stock-out-text)">
                        สินค้าหมด
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-dark text-base mb-1">
                    {product.name_th}
                  </h3>
                  <p className="text-sm text-dark/50 mb-3 line-clamp-2">
                    {product.description_th}
                  </p>

                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold text-primary">
                      {formatPrice(Number(product.price))}
                    </span>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleAddToCart(product); }}
                      disabled={product.stock_quantity === 0}
                      className="flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-semibold rounded-full hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      เพิ่ม
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="text-center py-20 text-dark/40">
            <Package className="w-16 h-16 mx-auto mb-4" />
            <p className="text-lg">ไม่พบสินค้าในหมวดหมู่นี้</p>
          </div>
        )}
      </div>

      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
}
