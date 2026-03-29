import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Product = {
  id: string;
  name_th: string;
  price: number;
  category: string;
  stock_quantity: number;
  image_url: string | null;
  description_th: string | null;
  created_at?: string;
  updated_at?: string;
};

/** Parse image_url field — handles both plain URLs and JSON array strings. */
export function parseImageUrls(imageUrl: string | null): string[] {
  if (!imageUrl) return [];
  const trimmed = imageUrl.trim();
  if (trimmed.startsWith("[")) {
    try {
      const arr = JSON.parse(trimmed) as unknown;
      if (Array.isArray(arr)) return arr.filter((u): u is string => typeof u === "string" && u.length > 0);
    } catch {
      /* fall through */
    }
  }
  return trimmed ? [trimmed] : [];
}

/** Format a price value consistently as ฿1,234. */
export function formatPrice(price: number): string {
  return `฿${price.toLocaleString("th-TH")}`;
}

/** Get the first image URL for thumbnail display. */
export function getFirstImageUrl(imageUrl: string | null): string | null {
  const urls = parseImageUrls(imageUrl);
  return urls[0] ?? null;
}

export type Order = {
  id: string;
  customer_name: string;
  phone: string;
  address: string;
  total_price: number;
  slip_url: string | null;
  status: "pending" | "shipped" | "completed" | "cancelled";
  created_at?: string;
  items?: unknown;
};
