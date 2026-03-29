"use client";

import { useState, type FormEvent, type ChangeEvent } from "react";
import { motion } from "framer-motion";
import { Upload, CheckCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useCartStore } from "@/store/cart";
import { supabase, formatPrice } from "@/lib/supabase";
import PromptPayQR from "@/components/PromptPayQR";

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCartStore();
  const [form, setForm] = useState({
    customer_name: "",
    phone: "",
    address: "",
  });
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [slipPreview, setSlipPreview] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSlipChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setFormError("กรุณาอัปโหลดไฟล์รูปภาพ (JPEG, PNG, WebP) เท่านั้น");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError("ไฟล์ต้องมีขนาดไม่เกิน 5MB");
      return;
    }

    setFormError(null);
    setSlipFile(file);
    const reader = new FileReader();
    reader.onload = () => setSlipPreview(reader.result as string);
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (items.length === 0) return;
    setFormError(null);
    setSubmitting(true);

    try {
      let slip_url: string | null = null;

      if (slipFile) {
        const fileExt = slipFile.name.split(".").pop();
        const fileName = `${Date.now()}-${crypto.randomUUID()}.${fileExt}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("slips")
          .upload(fileName, slipFile);

        if (!uploadError && uploadData) {
          const {
            data: { publicUrl },
          } = supabase.storage.from("slips").getPublicUrl(uploadData.path);
          slip_url = publicUrl;
        }
      }

      await supabase.from("orders").insert({
        customer_name: form.customer_name,
        phone: form.phone,
        address: form.address,
        total_price: totalPrice(),
        slip_url,
        status: "pending",
      });

      clearCart();
      setSuccess(true);
    } catch {
      setFormError("ไม่สามารถส่งคำสั่งซื้อได้ กรุณาลองอีกครั้ง");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center px-4"
        >
          <CheckCircle className="w-20 h-20 text-primary mx-auto mb-6" />
          <h1 className="text-2xl font-bold text-dark mb-3">
            สั่งซื้อสำเร็จ!
          </h1>
          <p className="text-dark/60 mb-8">
            ขอบคุณที่สั่งซื้อ ปอ.การเปา จะรีบจัดส่งให้เร็วที่สุด
          </p>
          <Link
            href="/"
            className="inline-block px-8 py-3 bg-primary text-white font-semibold rounded-full hover:bg-primary/90 transition-colors"
          >
            กลับหน้าแรก
          </Link>
        </motion.div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center px-4">
          <p className="text-xl text-dark/60 mb-6">
            ไม่มีสินค้าในรถเข็น
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white font-semibold rounded-full hover:bg-primary/90 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            เลือกซื้อสินค้า
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <section className="bg-linear-to-br from-primary-light/30 to-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold text-dark text-center"
          >
            สั่งซื้อ<span className="text-primary">สินค้า</span>
          </motion.h1>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
          {/* Order Summary */}
          <div>
            <h2 className="text-lg font-bold text-dark mb-4">
              สรุปรายการสั่งซื้อ
            </h2>
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.product.id}
                  className="flex justify-between items-center p-3 bg-primary-light/10 rounded-2xl"
                >
                  <div>
                    <p className="font-semibold text-dark text-sm">
                      {item.product.name_th}
                    </p>
                    <p className="text-xs text-dark/50 mt-0.5">
                      จำนวน: {item.quantity}
                    </p>
                  </div>
                  {/* Price is decision-critical — use larger, bolder text */}
                  <span className="font-bold text-primary text-base">
                    {formatPrice(item.product.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center mt-4 pt-4 border-t border-primary-light/30">
              <span className="font-semibold text-dark">ยอดรวมทั้งหมด</span>
              <span className="text-2xl font-bold text-primary">
                {formatPrice(totalPrice())}
              </span>
            </div>

            {/* PromptPay */}
            <div className="mt-6 sm:mt-8 p-4 sm:p-6 bg-primary-light/10 rounded-2xl text-center">
              <h3 className="font-bold text-dark mb-3">
                ชำระเงินผ่าน PromptPay
              </h3>
              <PromptPayQR
                promptPayId={process.env.NEXT_PUBLIC_PROMPTPAY_ID ?? ""}
                amount={totalPrice()}
              />
              <p className="text-sm text-dark/50 mt-3">
                สแกน QR Code แล้วโอนจำนวน{" "}
                <span className="font-bold text-primary">{formatPrice(totalPrice())}</span>
              </p>
            </div>
          </div>

          {/* Checkout Form */}
          <div>
            <h2 className="text-lg font-bold text-dark mb-4">
              ข้อมูลการจัดส่ง
            </h2>

            {formError && (
              <div
                role="status"
                aria-live="polite"
                className="mb-4 rounded-2xl px-4 py-3 text-sm"
                style={{
                  backgroundColor: "var(--color-error-bg)",
                  border: "1px solid var(--color-error-border)",
                  color: "var(--color-error-text)",
                }}
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="customer_name" className="block text-sm font-medium text-dark mb-1">
                  ชื่อ-นามสกุล
                </label>
                <input
                  id="customer_name"
                  type="text"
                  name="customer_name"
                  value={form.customer_name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-primary-light/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-dark"
                  placeholder="กรุณากรอกชื่อ-นามสกุล"
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-dark mb-1">
                  เบอร์โทรศัพท์
                </label>
                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  pattern="[0-9]{9,10}"
                  className="w-full px-4 py-3 border border-primary-light/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-dark"
                  placeholder="08x-xxx-xxxx"
                />
              </div>

              <div>
                <label htmlFor="address" className="block text-sm font-medium text-dark mb-1">
                  ที่อยู่จัดส่ง
                </label>
                <textarea
                  id="address"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  required
                  rows={3}
                  className="w-full px-4 py-3 border border-primary-light/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-dark resize-none"
                  placeholder="กรุณากรอกที่อยู่สำหรับจัดส่ง"
                />
              </div>

              {/* Slip Upload */}
              <div>
                <label htmlFor="slip-file" className="block text-sm font-medium text-dark mb-1">
                  อัปโหลดสลิปการโอนเงิน
                </label>
                <label
                  htmlFor="slip-file"
                  className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-primary-light rounded-2xl cursor-pointer hover:bg-primary-light/5 transition-colors"
                >
                  {slipPreview ? (
                    <img
                      src={slipPreview}
                      alt="Slip preview"
                      className="h-full object-contain rounded-xl p-2"
                    />
                  ) : (
                    <div className="text-center text-dark/40">
                      <Upload className="w-8 h-8 mx-auto mb-2" />
                      <p className="text-sm">คลิกเพื่ออัปโหลดสลิป</p>
                    </div>
                  )}
                  <input
                    id="slip-file"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleSlipChange}
                    className="hidden"
                  />
                </label>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-primary text-white font-semibold rounded-full hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                {submitting ? "กำลังส่งคำสั่งซื้อ..." : "ยืนยันสั่งซื้อ"}
              </motion.button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
