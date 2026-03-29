"use client";

import Link from "next/link";
import Image from "next/image";
import { MessageSquare, Camera, MessageCircle } from "lucide-react";

const bouncingLogos = [
  { src: "/logo/footer-logo-1.svg", alt: "ปอ.การเปา ตัวละคร 1", width: 48, height: 30, animation: "bounce-across-1 14s ease-in-out infinite" },
  { src: "/logo/footer-logo-2.svg", alt: "ปอ.การเปา ตัวละคร 2", width: 54, height: 34, animation: "bounce-across-2 16s ease-in-out 1s infinite" },
  { src: "/logo/footer-logo-3.svg", alt: "ปอ.การเปา ตัวละคร 3", width: 44, height: 30, animation: "bounce-across-3 18s ease-in-out 2s infinite" },
];

export default function Footer() {
  return (
    <footer aria-label="ส่วนท้ายเว็บไซต์" className="relative bg-primary text-white mt-auto overflow-hidden">
      <style>{`
        @keyframes bounce-across-1 {
          0%    { transform: translateX(0)    translateY(0)     rotate(0deg); }
          5%    { transform: translateX(3vw)  translateY(-18px) rotate(3deg); }
          10%   { transform: translateX(6vw)  translateY(0)     rotate(0deg); }
          15%   { transform: translateX(10vw) translateY(-16px) rotate(-3deg); }
          20%   { transform: translateX(14vw) translateY(0)     rotate(0deg); }
          25%   { transform: translateX(18vw) translateY(-20px) rotate(4deg); }
          30%   { transform: translateX(22vw) translateY(0)     rotate(0deg); }
          35%   { transform: translateX(26vw) translateY(-14px) rotate(-2deg); }
          40%   { transform: translateX(30vw) translateY(0)     rotate(0deg); }
          45%   { transform: translateX(35vw) translateY(-18px) rotate(3deg); }
          50%   { transform: translateX(40vw) translateY(0)     rotate(0deg); }
          55%   { transform: translateX(35vw) translateY(-16px) rotate(-3deg); }
          60%   { transform: translateX(30vw) translateY(0)     rotate(0deg); }
          65%   { transform: translateX(25vw) translateY(-20px) rotate(4deg); }
          70%   { transform: translateX(20vw) translateY(0)     rotate(0deg); }
          75%   { transform: translateX(15vw) translateY(-14px) rotate(-2deg); }
          80%   { transform: translateX(10vw) translateY(0)     rotate(0deg); }
          85%   { transform: translateX(6vw)  translateY(-16px) rotate(3deg); }
          90%   { transform: translateX(3vw)  translateY(0)     rotate(0deg); }
          95%   { transform: translateX(1vw)  translateY(-12px) rotate(-2deg); }
          100%  { transform: translateX(0)    translateY(0)     rotate(0deg); }
        }
        @keyframes bounce-across-2 {
          0%    { transform: translateX(55vw) translateY(0)     rotate(0deg); }
          5%    { transform: translateX(51vw) translateY(-20px) rotate(-4deg); }
          10%   { transform: translateX(47vw) translateY(0)     rotate(0deg); }
          15%   { transform: translateX(42vw) translateY(-16px) rotate(3deg); }
          20%   { transform: translateX(37vw) translateY(0)     rotate(0deg); }
          25%   { transform: translateX(32vw) translateY(-22px) rotate(-5deg); }
          30%   { transform: translateX(27vw) translateY(0)     rotate(0deg); }
          35%   { transform: translateX(22vw) translateY(-18px) rotate(4deg); }
          40%   { transform: translateX(17vw) translateY(0)     rotate(0deg); }
          45%   { transform: translateX(12vw) translateY(-14px) rotate(-3deg); }
          50%   { transform: translateX(8vw)  translateY(0)     rotate(0deg); }
          55%   { transform: translateX(14vw) translateY(-20px) rotate(4deg); }
          60%   { transform: translateX(20vw) translateY(0)     rotate(0deg); }
          65%   { transform: translateX(27vw) translateY(-16px) rotate(-3deg); }
          70%   { transform: translateX(34vw) translateY(0)     rotate(0deg); }
          75%   { transform: translateX(40vw) translateY(-22px) rotate(5deg); }
          80%   { transform: translateX(45vw) translateY(0)     rotate(0deg); }
          85%   { transform: translateX(49vw) translateY(-14px) rotate(-2deg); }
          90%   { transform: translateX(52vw) translateY(0)     rotate(0deg); }
          95%   { transform: translateX(54vw) translateY(-12px) rotate(3deg); }
          100%  { transform: translateX(55vw) translateY(0)     rotate(0deg); }
        }
        @keyframes bounce-across-3 {
          0%    { transform: translateX(25vw) translateY(0)     rotate(0deg); }
          5%    { transform: translateX(29vw) translateY(-22px) rotate(5deg); }
          10%   { transform: translateX(33vw) translateY(0)     rotate(0deg); }
          15%   { transform: translateX(38vw) translateY(-16px) rotate(-3deg); }
          20%   { transform: translateX(43vw) translateY(0)     rotate(0deg); }
          25%   { transform: translateX(48vw) translateY(-20px) rotate(4deg); }
          30%   { transform: translateX(54vw) translateY(0)     rotate(0deg); }
          35%   { transform: translateX(60vw) translateY(-18px) rotate(-4deg); }
          40%   { transform: translateX(65vw) translateY(0)     rotate(0deg); }
          45%   { transform: translateX(68vw) translateY(-14px) rotate(3deg); }
          50%   { transform: translateX(65vw) translateY(0)     rotate(0deg); }
          55%   { transform: translateX(60vw) translateY(-20px) rotate(-5deg); }
          60%   { transform: translateX(55vw) translateY(0)     rotate(0deg); }
          65%   { transform: translateX(49vw) translateY(-16px) rotate(3deg); }
          70%   { transform: translateX(43vw) translateY(0)     rotate(0deg); }
          75%   { transform: translateX(38vw) translateY(-22px) rotate(-4deg); }
          80%   { transform: translateX(33vw) translateY(0)     rotate(0deg); }
          85%   { transform: translateX(30vw) translateY(-14px) rotate(3deg); }
          90%   { transform: translateX(28vw) translateY(0)     rotate(0deg); }
          95%   { transform: translateX(26vw) translateY(-12px) rotate(-2deg); }
          100%  { transform: translateX(25vw) translateY(0)     rotate(0deg); }
        }
      `}</style>
      <div
        className="absolute inset-0 bg-repeat pointer-events-none"
        style={{ backgroundImage: "url('/pattern.svg')", backgroundSize: "2500px", filter: "brightness(0) invert(1)", opacity: 0.12 }}
        aria-hidden="true"
      />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Bouncing characters — hidden on small screens to avoid clutter */}
        <div className="absolute inset-0 pointer-events-none hidden sm:block" aria-hidden="true">
          {bouncingLogos.map((logo) => (
            <Image
              key={logo.src}
              src={logo.src}
              alt={logo.alt}
              width={logo.width}
              height={logo.height}
              className="absolute bottom-3 left-0 h-auto brightness-0 invert"
              style={{
                width: logo.width,
                animation: logo.animation,
              }}
            />
          ))}
        </div>

        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">          <nav aria-label="เมนูส่วนท้าย" className="flex items-center gap-4 sm:gap-5 text-sm text-white/80 flex-wrap">
            <Link href="/" className="hover:text-white transition-colors">
              หน้าแรก
            </Link>
            <Link href="/products" className="hover:text-white transition-colors">
              สินค้า
            </Link>
            <Link href="/about" className="hover:text-white transition-colors">
              เกี่ยวกับเรา
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="#"
              aria-label="Facebook"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/30 text-white/80 hover:border-white hover:text-white transition-colors"
            >
              <MessageSquare className="h-4 w-4" />
            </a>
            <a
              href="#"
              aria-label="Instagram"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/30 text-white/80 hover:border-white hover:text-white transition-colors"
            >
              <Camera className="h-4 w-4" />
            </a>
            <a
              href="#"
              aria-label="LINE Official"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/30 text-white/80 hover:border-white hover:text-white transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
