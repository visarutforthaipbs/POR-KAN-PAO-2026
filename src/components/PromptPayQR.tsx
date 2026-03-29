"use client";

import { useEffect, useState } from "react";
import generatePayload from "promptpay-qr";
import { toDataURL } from "qrcode";

interface Props {
  /** PromptPay target — 10-digit phone or 13-digit citizen/tax ID */
  promptPayId: string;
  /** Amount in Thai Baht */
  amount: number;
}

export default function PromptPayQR({ promptPayId, amount }: Props) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!promptPayId) return;

    let cancelled = false;

    async function generate() {
      try {
        const payload = generatePayload(promptPayId, { amount });
        const dataUrl = await toDataURL(payload, {
          width: 240,
          margin: 2,
          errorCorrectionLevel: "M",
          color: { dark: "#2d271c", light: "#ffffff" },
        });
        if (!cancelled) setQrDataUrl(dataUrl);
      } catch {
        // QR generation failed — caller shows fallback
      }
    }

    generate();

    return () => {
      cancelled = true;
    };
  }, [promptPayId, amount]);

  if (!promptPayId) {
    return (
      <div className="w-48 h-48 bg-white rounded-2xl mx-auto flex items-center justify-center border-2 border-dashed border-primary-light text-center px-4">
        <p className="text-xs text-dark/40">
          ตั้งค่า NEXT_PUBLIC_PROMPTPAY_ID ในไฟล์ .env.local
        </p>
      </div>
    );
  }

  if (!qrDataUrl) {
    return (
      <div className="w-48 h-48 rounded-2xl mx-auto animate-pulse bg-primary-light/20" />
    );
  }

  return (
    <img
      src={qrDataUrl}
      alt={`PromptPay QR Code สำหรับ ${promptPayId} จำนวน ฿${amount.toLocaleString("th-TH")}`}
      className="w-48 h-48 rounded-2xl mx-auto"
    />
  );
}
