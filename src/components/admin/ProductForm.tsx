"use client";

import { useRef, useState } from "react";
import { supabase, type Product, parseImageUrls } from "@/lib/supabase";
import { X, UploadCloud, Trash2 } from "lucide-react";

interface ProductFormProps {
  product?: Product | null;
  onSubmit: () => void;
  onCancel: () => void;
}

const categories = [
  "ซาลาเปาอุ่นร้อน",
  "เซ็ตแช่แข็ง",
  "merchandise",
];

const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const PRODUCT_BUCKET = process.env.NEXT_PUBLIC_SUPABASE_PRODUCTS_BUCKET ?? "products";

export default function ProductForm({
  product,
  onSubmit,
  onCancel,
}: ProductFormProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageUrls, setImageUrls] = useState<string[]>(
    parseImageUrls(product?.image_url ?? null)
  );
  const [formData, setFormData] = useState({
    name_th: product?.name_th || "",
    description_th: product?.description_th || "",
    price: String(product?.price ?? ""),
    category: product?.category || categories[0],
    stock_quantity: String(product?.stock_quantity ?? ""),
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const productData = {
        name_th: formData.name_th,
        description_th: formData.description_th,
        price: parseFloat(String(formData.price)),
        category: formData.category,
        stock_quantity: parseInt(String(formData.stock_quantity)),
        image_url:
          imageUrls.length === 0
            ? ""
            : imageUrls.length === 1
              ? imageUrls[0]
              : JSON.stringify(imageUrls),
      };

      if (product?.id) {
        const { error } = await supabase
          .from("products")
          .update(productData)
          .eq("id", product.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("products")
          .insert([productData]);

        if (error) throw error;
      }

      onSubmit();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  async function uploadImage(file: File) {
    if (!file.type.startsWith("image/")) {
      setError("ไฟล์ต้องเป็นรูปภาพเท่านั้น");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("ไฟล์รูปต้องมีขนาดไม่เกิน 5MB");
      return;
    }

    if (imageUrls.length >= MAX_IMAGES) {
      setError(`อัปโหลดได้สูงสุด ${MAX_IMAGES} รูป`);
      return;
    }

    setError(null);
    setUploading(true);

    try {
      const fileExt = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const fileName = `products/${Date.now()}-${crypto.randomUUID()}.${fileExt}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(PRODUCT_BUCKET)
        .upload(fileName, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError || !uploadData) {
        throw new Error(uploadError?.message || "อัปโหลดรูปไม่สำเร็จ");
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from(PRODUCT_BUCKET).getPublicUrl(uploadData.path);

      if (!publicUrl) {
        throw new Error("ไม่สามารถสร้างลิงก์รูปภาพได้");
      }

      setImageUrls((prev) => [...prev, publicUrl]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "อัปโหลดรูปไม่สำเร็จ");
    } finally {
      setUploading(false);
    }
  }

  async function uploadMultipleImages(files: FileList | File[]) {
    const fileArray = Array.from(files);
    const remaining = MAX_IMAGES - imageUrls.length;

    if (fileArray.length > remaining) {
      setError(`เพิ่มได้อีก ${remaining} รูป (สูงสุด ${MAX_IMAGES} รูป)`);
      return;
    }

    for (const file of fileArray) {
      await uploadImage(file);
    }
  }

  function removeImage(index: number) {
    setImageUrls((prev) => prev.filter((_, i) => i !== index));
  }

  function onDropFile(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    if (files?.length) {
      uploadMultipleImages(files);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-dark">
          {product ? "แก้ไขสินค้า" : "เพิ่มสินค้าใหม่"}
        </h2>
        <button
          onClick={onCancel}
          aria-label="ปิดฟอร์มสินค้า"
          className="text-dark/60 hover:text-dark"
        >
          <X size={24} />
        </button>
      </div>

      {error && (
        <div
          role="status"
          aria-live="polite"
          className="px-4 py-3 rounded-xl text-sm"
          style={{
            backgroundColor: "var(--color-error-bg)",
            border: "1px solid var(--color-error-border)",
            color: "var(--color-error-text)",
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name_th" className="block text-sm font-medium text-dark mb-1">
            ชื่อสินค้า
          </label>
          <input
            id="name_th"
            type="text"
            name="name_th"
            value={formData.name_th}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-primary-light rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
            placeholder="ซาลาเปาไส้หมูสับ"
          />
        </div>

        <div>
          <label htmlFor="description_th" className="block text-sm font-medium text-dark mb-1">
            คำอธิบาย
          </label>
          <textarea
            id="description_th"
            name="description_th"
            value={formData.description_th}
            onChange={handleChange}
            required
            rows={3}
            className="w-full px-4 py-2 border border-primary-light rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
            placeholder="ไส้หมูสับเครื่องเทศสูตรพิเศษ แป้งนุ่มฟู"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="price" className="block text-sm font-medium text-dark mb-1">
              ราคา (บาท)
            </label>
            <input
              id="price"
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              required
              step="0.01"
              min="0"
              className="w-full px-4 py-2 border border-primary-light rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="15"
            />
          </div>

          <div>
            <label htmlFor="stock_quantity" className="block text-sm font-medium text-dark mb-1">
              จำนวนสต็อก
            </label>
            <input
              id="stock_quantity"
              type="number"
              name="stock_quantity"
              value={formData.stock_quantity}
              onChange={handleChange}
              required
              min="0"
              className="w-full px-4 py-2 border border-primary-light rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="50"
            />
          </div>
        </div>

        <div>
          <label htmlFor="category" className="block text-sm font-medium text-dark mb-1">
            หมวดหมู่
          </label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-primary-light rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-dark mb-2">
            รูปสินค้า ({imageUrls.length}/{MAX_IMAGES})
          </label>

          {imageUrls.length < MAX_IMAGES && (
            <div
              role="button"
              tabIndex={0}
              aria-label="อัปโหลดรูปสินค้า"
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDropFile}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`border-2 border-dashed rounded-2xl p-6 transition-all select-none ${
                dragOver
                  ? "border-primary bg-primary-light/30 scale-[1.01] cursor-copy"
                  : "border-primary-light hover:border-primary/60 hover:bg-primary-light/10 cursor-pointer"
              }`}
            >
              <div className="flex flex-col items-center justify-center text-center gap-2 pointer-events-none">
                <UploadCloud
                  className={`w-8 h-8 transition-colors ${dragOver ? "text-primary" : "text-primary/60"}`}
                />
                <p className={`text-sm font-medium transition-colors ${dragOver ? "text-primary" : "text-dark"}`}>
                  {dragOver ? "ปล่อยเพื่ออัปโหลด" : "ลากไฟล์รูปมาวาง หรือกดเพื่อเลือกรูป"}
                </p>
                <p className="text-xs text-dark/60">
                  รองรับ JPG, PNG, WEBP (สูงสุด 5MB) — เพิ่มได้อีก {MAX_IMAGES - imageUrls.length} รูป
                </p>
              </div>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              const files = e.target.files;
              if (files?.length) {
                uploadMultipleImages(files);
              }
              e.target.value = "";
            }}
          />

          {uploading && (
            <p role="status" aria-live="polite" className="text-sm text-primary mt-2">
              กำลังอัปโหลดรูป...
            </p>
          )}

          {imageUrls.length > 0 && (
            <div className="flex flex-wrap gap-3 mt-3">
              {imageUrls.map((url, i) => (
                <div key={i} className="relative group w-24 h-24 rounded-xl overflow-hidden bg-primary-light/20">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={`preview ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute top-1 right-1 bg-dark/70 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label={`ลบรูปที่ ${i + 1}`}
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                  {i === 0 && (
                    <span className="absolute bottom-1 left-1 text-[10px] bg-primary text-white px-1.5 py-0.5 rounded">
                      หน้าปก
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={loading || uploading}
            className="flex-1 bg-primary text-white px-4 py-2 rounded-full hover:bg-primary/90 disabled:opacity-50 transition font-medium"
          >
            {loading ? "กำลังบันทึก..." : product ? "อัปเดตสินค้า" : "เพิ่มสินค้า"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 border border-dark/20 text-dark px-4 py-2 rounded-full hover:bg-primary-light/10 transition font-medium"
          >
            ยกเลิก
          </button>
        </div>
      </form>
    </div>
  );
}
