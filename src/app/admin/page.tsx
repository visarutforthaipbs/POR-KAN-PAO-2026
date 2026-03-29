"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Package,
  Plus,
  Edit2,
  Trash2,
  LogOut,
  Boxes,
  AlertTriangle,
  Banknote,
  Archive,
  CheckCircle,
  XCircle,
  Clock,
  Phone,
  MapPin,
  ExternalLink,
  ShoppingBag,
} from "lucide-react";
import {
  supabase,
  type Product,
  type Order,
  getFirstImageUrl,
  formatPrice,
} from "@/lib/supabase";
import ProductForm from "../../components/admin/ProductForm";

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const STATUS_LABELS: Record<Order["status"], string> = {
  pending: "รอดำเนินการ",
  shipped: "จัดส่งแล้ว",
  completed: "เสร็จสิ้น",
  cancelled: "ยกเลิก",
};

const STATUS_CLASSES: Record<Order["status"], string> = {
  pending: "bg-yellow-100 text-yellow-800",
  shipped: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-700",
};

export default function AdminPage() {
  const router = useRouter();

  // ─── Auth ──────────────────────────────────────────────────────────────────
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAuthed, setIsAuthed] = useState(false);

  // ─── Tab ───────────────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState<"products" | "orders">("products");

  // ─── Products ──────────────────────────────────────────────────────────────
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productError, setProductError] = useState<string | null>(null);

  // ─── Orders ────────────────────────────────────────────────────────────────
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);

  // ─── Modal focus trap ──────────────────────────────────────────────────────
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showForm) return;
    const modal = modalRef.current;
    if (!modal) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    modal.querySelectorAll<HTMLElement>(FOCUSABLE)[0]?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setShowForm(false);
        setEditingProduct(null);
        return;
      }
      if (e.key !== "Tab") return;
      const els = Array.from(modal!.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!els.length) return;
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus();
    };
  }, [showForm]);

  // ─── Auth check ────────────────────────────────────────────────────────────
  useEffect(() => {
    let isMounted = true;

    async function verifySession() {
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (!isMounted) return;
      if (sessionError || !data.session) {
        setIsAuthed(false);
        setCheckingAuth(false);
        router.replace("/admin/login");
        return;
      }
      setIsAuthed(true);
      setCheckingAuth(false);
      fetchProducts();
    }

    verifySession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) { setIsAuthed(false); router.replace("/admin/login"); }
    });

    return () => { isMounted = false; subscription.unsubscribe(); };
  }, [router]);

  // ─── Real-time products ────────────────────────────────────────────────────
  useEffect(() => {
    if (!isAuthed) return;
    const ch = supabase
      .channel("admin-products-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "products" }, fetchProducts)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [isAuthed]);

  // ─── Real-time orders ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!isAuthed || activeTab !== "orders") return;
    fetchOrders();
    const ch = supabase
      .channel("admin-orders-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, fetchOrders)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [isAuthed, activeTab]);

  // ─── Data fetchers ─────────────────────────────────────────────────────────
  async function fetchProducts() {
    setLoadingProducts(true);
    setProductError(null);
    try {
      const { data, error } = await supabase.from("products").select("*").order("category");
      if (error) throw error;
      const normalized = (data || []).map((item) => ({
        ...item,
        price: Number(item.price ?? 0),
        stock_quantity: Number(item.stock_quantity ?? 0),
        image_url: item.image_url ?? "",
        description_th: item.description_th ?? "",
      }));
      setProducts(normalized as Product[]);
    } catch (err) {
      setProductError(err instanceof Error ? err.message : "โหลดข้อมูลสินค้าไม่สำเร็จ");
    } finally {
      setLoadingProducts(false);
    }
  }

  async function fetchOrders() {
    setLoadingOrders(true);
    setOrderError(null);
    try {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setOrders((data || []) as Order[]);
    } catch (err) {
      setOrderError(err instanceof Error ? err.message : "โหลดคำสั่งซื้อไม่สำเร็จ");
    } finally {
      setLoadingOrders(false);
    }
  }

  async function updateOrderStatus(id: string, status: Order["status"]) {
    try {
      const { error } = await supabase.from("orders").update({ status }).eq("id", id);
      if (error) throw error;
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    } catch (err) {
      alert(err instanceof Error ? err.message : "อัปเดตสถานะไม่สำเร็จ");
    }
  }

  async function deleteProduct(id: string) {
    if (!confirm("ยืนยันการลบสินค้านี้?")) return;
    try {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw error;
      setProducts(products.filter((p) => p.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "ลบสินค้าไม่สำเร็จ");
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
  }

  function handleFormSubmit() {
    setShowForm(false);
    setEditingProduct(null);
    fetchProducts();
  }

  const analytics = useMemo(() => ({
    totalProducts: products.length,
    totalStock: products.reduce((acc, p) => acc + Number(p.stock_quantity || 0), 0),
    outOfStock: products.filter((p) => Number(p.stock_quantity || 0) === 0).length,
    inventoryValue: products.reduce(
      (acc, p) => acc + Number(p.price || 0) * Number(p.stock_quantity || 0), 0
    ),
  }), [products]);

  const pendingOrderCount = orders.filter((o) => o.status === "pending").length;

  // ─── Loading / unauthed guards ─────────────────────────────────────────────
  if (checkingAuth) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#f3f3f3]">
        <p className="text-dark/70 text-lg">กำลังตรวจสอบสิทธิ์ผู้ดูแล...</p>
      </div>
    );
  }
  if (!isAuthed) return null;

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#f3f3f3]">
      {/* Header */}
      <div className="bg-white border-b border-primary-light/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-dark">แอดมินสินค้า</h1>
              <p className="text-dark/60 mt-1 text-sm sm:text-base">จัดการสินค้า สต็อก และรูปภาพ</p>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              {activeTab === "products" && (
                <button
                  onClick={() => { setEditingProduct(null); setShowForm(true); }}
                  className="flex items-center gap-1.5 sm:gap-2 bg-primary text-white px-3 sm:px-4 py-2 rounded-full hover:bg-primary/90 transition text-sm sm:text-base"
                >
                  <Plus size={18} />
                  <span className="hidden sm:inline">เพิ่มสินค้า</span>
                  <span className="sm:hidden">เพิ่ม</span>
                </button>
              )}
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 sm:gap-2 border border-dark/20 text-dark px-3 sm:px-4 py-2 rounded-full hover:bg-white transition text-sm sm:text-base"
              >
                <LogOut size={18} />
                <span className="hidden sm:inline">ออกจากระบบ</span>
                <span className="sm:hidden">ออก</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-primary-light/50">
            <p className="text-dark/60 text-xs sm:text-sm">จำนวนสินค้า</p>
            <div className="flex items-center justify-between mt-2">
              <p className="text-2xl sm:text-3xl font-bold text-dark">{analytics.totalProducts}</p>
              <Boxes className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-primary-light/50">
            <p className="text-dark/60 text-xs sm:text-sm">จำนวนสต็อกทั้งหมด</p>
            <div className="flex items-center justify-between mt-2">
              <p className="text-2xl sm:text-3xl font-bold text-dark">{analytics.totalStock}</p>
              <Archive className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-primary-light/50">
            <p className="text-dark/60 text-xs sm:text-sm">สินค้าหมด</p>
            <div className="flex items-center justify-between mt-2">
              <p className="text-2xl sm:text-3xl font-bold text-dark">{analytics.outOfStock}</p>
              <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-(--color-warning-text)" />
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-primary-light/50">
            <p className="text-dark/60 text-xs sm:text-sm">มูลค่าสินค้าคงคลัง</p>
            <div className="flex items-center justify-between mt-2">
              <p className="text-xl sm:text-3xl font-bold text-dark">{formatPrice(analytics.inventoryValue)}</p>
              <Banknote className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
            </div>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="flex gap-1 bg-white rounded-2xl p-1 border border-primary-light/50 mb-6 w-full sm:w-fit">
          <button
            onClick={() => setActiveTab("products")}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 sm:px-5 py-2 rounded-xl text-sm font-medium transition-colors ${
              activeTab === "products"
                ? "bg-primary text-white"
                : "text-dark/60 hover:text-dark"
            }`}
          >
            <Boxes size={16} />
            สินค้า
          </button>
          <button
            onClick={() => setActiveTab("orders")}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 sm:px-5 py-2 rounded-xl text-sm font-medium transition-colors ${
              activeTab === "orders"
                ? "bg-primary text-white"
                : "text-dark/60 hover:text-dark"
            }`}
          >
            <ShoppingBag size={16} />
            คำสั่งซื้อ
            {pendingOrderCount > 0 && (
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-yellow-400 text-dark text-xs font-bold">
                {pendingOrderCount}
              </span>
            )}
          </button>
        </div>

        {/* ── Products Tab ───────────────────────────────────────────────────── */}
        {activeTab === "products" && (
          <>
            {/* Product Form Modal */}
            {showForm && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                onClick={() => setShowForm(false)}
              >
                <motion.div
                  ref={modalRef}
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  role="dialog"
                  aria-modal="true"
                  aria-label={editingProduct ? "แก้ไขสินค้า" : "เพิ่มสินค้าใหม่"}
                  className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <ProductForm
                    product={editingProduct}
                    onSubmit={handleFormSubmit}
                    onCancel={() => { setShowForm(false); setEditingProduct(null); }}
                  />
                </motion.div>
              </motion.div>
            )}

            {productError && (
              <div
                role="status"
                aria-live="polite"
                className="mb-4 px-4 py-3 rounded-xl text-sm"
                style={{
                  backgroundColor: "var(--color-error-bg)",
                  border: "1px solid var(--color-error-border)",
                  color: "var(--color-error-text)",
                }}
              >
                {productError}
              </div>
            )}

            {loadingProducts ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
                <p className="text-dark/70 mt-4">กำลังโหลดสินค้า...</p>
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-primary-light/50">
                <Package size={48} className="mx-auto text-dark/30 mb-4" />
                <p className="text-dark/60 mb-4">ยังไม่มีสินค้า</p>
                <button
                  onClick={() => setShowForm(true)}
                  className="inline-flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-primary/90"
                >
                  <Plus size={20} />
                  เพิ่มสินค้าชิ้นแรก
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto bg-white rounded-2xl border border-primary-light/50 shadow-sm">
                <table className="w-full min-w-160" aria-label="ตารางรายการสินค้า">
                  <thead className="bg-primary-light/20 border-b border-primary-light/40">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-dark">สินค้า</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-dark">หมวดหมู่</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-dark">ราคา</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-dark">สต็อก</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-dark">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-primary-light/30">
                    {products.map((product) => (
                      <tr key={product.id} className="hover:bg-primary-light/10">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-14 h-14 rounded-xl overflow-hidden bg-primary-light/20 shrink-0 flex items-center justify-center">
                              {getFirstImageUrl(product.image_url) ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={getFirstImageUrl(product.image_url)!}
                                  alt={product.name_th}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="text-xs text-dark/60">ไม่มีรูป</span>
                              )}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-dark">{product.name_th}</p>
                              <p className="text-xs text-dark/60 mt-1">
                                {(product.description_th || "").substring(0, 50)}...
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-dark/70">{product.category}</td>
                        <td className="px-6 py-4 text-sm font-medium text-dark">
                          {formatPrice(Number(product.price))}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className="inline-block px-2 py-1 rounded-full text-sm font-medium"
                            style={
                              Number(product.stock_quantity) > 0
                                ? { backgroundColor: "var(--color-stock-in-bg)", color: "var(--color-primary)" }
                                : { backgroundColor: "var(--color-stock-out-bg)", color: "var(--color-stock-out-text)" }
                            }
                          >
                            {product.stock_quantity}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => { setEditingProduct(product); setShowForm(true); }}
                              aria-label={`แก้ไข ${product.name_th}`}
                              className="p-2 text-primary hover:bg-primary-light/20 rounded-xl transition"
                              title="แก้ไข"
                            >
                              <Edit2 size={18} />
                            </button>
                            <button
                              onClick={() => deleteProduct(product.id)}
                              aria-label={`ลบ ${product.name_th}`}
                              className="p-2 flex items-center gap-1 hover:bg-(--color-warning-bg) rounded-xl transition"
                              style={{ color: "var(--color-error-text)" }}
                              title="ลบ (ไม่สามารถยกเลิกได้)"
                            >
                              <AlertTriangle size={14} />
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Info Box */}
            <div className="mt-8 bg-[#edf6e8] border border-primary-light rounded-2xl p-4 text-sm text-dark">
              <p className="font-semibold mb-2">คู่มืออัปโหลดรูปสินค้า:</p>
              <ol className="list-decimal list-inside space-y-1">
                <li>ลากไฟล์รูปลงในช่อง Drag and Drop ของฟอร์มสินค้า</li>
                <li>ระบบจะอัปโหลดไปที่ Supabase Storage bucket สำหรับรูปสินค้าอัตโนมัติ</li>
                <li>รูปจะถูกบันทึกเป็น public URL เพื่อให้ใช้งานได้ทั้งในเครื่องและบน Vercel</li>
              </ol>
            </div>
          </>
        )}

        {/* ── Orders Tab ─────────────────────────────────────────────────────── */}
        {activeTab === "orders" && (
          <>
            {orderError && (
              <div
                role="status"
                aria-live="polite"
                className="mb-4 px-4 py-3 rounded-xl text-sm"
                style={{
                  backgroundColor: "var(--color-error-bg)",
                  border: "1px solid var(--color-error-border)",
                  color: "var(--color-error-text)",
                }}
              >
                {orderError}
              </div>
            )}

            {loadingOrders ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
                <p className="text-dark/70 mt-4">กำลังโหลดคำสั่งซื้อ...</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-primary-light/50">
                <ShoppingBag size={48} className="mx-auto text-dark/30 mb-4" />
                <p className="text-dark/60">ยังไม่มีคำสั่งซื้อ</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl border border-primary-light/50 p-5"
                  >
                    {/* Order header */}
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div>
                        <p className="text-xs text-dark/40 font-mono">
                          #{order.id.slice(0, 8).toUpperCase()}
                        </p>
                        <p className="text-xs text-dark/50 mt-0.5">
                          {order.created_at
                            ? new Date(order.created_at).toLocaleString("th-TH", {
                                dateStyle: "medium",
                                timeStyle: "short",
                              })
                            : "—"}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${STATUS_CLASSES[order.status]}`}
                      >
                        {order.status === "pending" && <Clock size={12} />}
                        {order.status === "completed" && <CheckCircle size={12} />}
                        {order.status === "cancelled" && <XCircle size={12} />}
                        {STATUS_LABELS[order.status]}
                      </span>
                    </div>

                    {/* Customer info */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                      <div className="flex items-start gap-2 text-sm text-dark">
                        <Package size={15} className="text-primary shrink-0 mt-0.5" />
                        <span className="font-medium">{order.customer_name}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-dark/70">
                        <Phone size={15} className="text-primary shrink-0" />
                        <span>{order.phone}</span>
                      </div>
                      <div className="flex items-start gap-2 text-sm text-dark/70 sm:col-span-2">
                        <MapPin size={15} className="text-primary shrink-0 mt-0.5" />
                        <span>{order.address}</span>
                      </div>
                    </div>

                    {/* Total + Slip */}
                    <div className="flex items-center justify-between gap-4 pt-4 border-t border-primary-light/30">
                      <div>
                        <p className="text-xs text-dark/50">ยอดชำระ</p>
                        <p className="text-2xl font-bold text-primary">
                          {formatPrice(Number(order.total_price))}
                        </p>
                      </div>
                      {order.slip_url && (
                        <a
                          href={order.slip_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 group flex flex-col items-center gap-1"
                          aria-label="ดูสลิปการโอน"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={order.slip_url}
                            alt="สลิปการโอน"
                            className="w-16 h-16 object-cover rounded-xl border border-primary-light group-hover:opacity-80 transition"
                          />
                          <span className="text-xs text-primary flex items-center gap-1">
                            <ExternalLink size={11} />
                            ดูสลิป
                          </span>
                        </a>
                      )}
                    </div>

                    {/* Action buttons — only for pending orders */}
                    {order.status === "pending" && (
                      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mt-4">
                        <button
                          onClick={() => updateOrderStatus(order.id, "completed")}
                          className="flex-1 flex items-center justify-center gap-2 py-2 bg-primary text-white text-sm font-semibold rounded-full hover:bg-primary/90 transition"
                        >
                          <CheckCircle size={16} />
                          อนุมัติคำสั่งซื้อ
                        </button>
                        <button
                          onClick={() => updateOrderStatus(order.id, "cancelled")}
                          className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold rounded-full border hover:bg-(--color-warning-bg) transition"
                          style={{
                            borderColor: "var(--color-error-border)",
                            color: "var(--color-error-text)",
                          }}
                        >
                          <XCircle size={16} />
                          ยกเลิก
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
