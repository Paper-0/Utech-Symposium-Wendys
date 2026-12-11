"use client";
import { MotionConfig } from "motion/react";
import { CartProvider } from "./cart/cart-provider";

// reducedMotion="user" respects prefers-reduced-motion for every Motion animation
export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <CartProvider>{children}</CartProvider>
    </MotionConfig>
  );
}
