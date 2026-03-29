"use client";

import { MotionConfig } from "framer-motion";

/**
 * Client-side providers wrapper.
 * MotionConfig reducedMotion="user" makes every Framer Motion animation
 * respect the user's prefers-reduced-motion OS setting.
 */
export default function Providers({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
