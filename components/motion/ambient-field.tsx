"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * A very low-contrast moving highlight with Framer Motion.
 * Decorative only, never interactive, and disabled when the visitor
 * asks for reduced motion.
 */
export function AmbientField({ className }: { className?: string }) {
  const reduce = useReducedMotion();

  const variants = {
    initial: { scale: 1, x: 0, y: 0 },
    animate: {
      scale: [1, 1.08, 1],
      x: [0, -48, 0],
      y: [0, 32, 0],
      transition: {
        duration: 22,
        repeat: Infinity,
      },
    },
  };

  const variantsB = {
    initial: { scale: 1, x: 0, y: 0 },
    animate: {
      scale: [1, 1.05, 1],
      x: [0, 32, 0],
      y: [0, -32, 0],
      transition: {
        duration: 28,
        repeat: Infinity,
        delay: 2,
      },
    },
  };

  const lineVariants = {
    initial: { x: 0 },
    animate: {
      x: ["0%", "12vw", "0%"],
      transition: {
        duration: 18,
        repeat: Infinity,
      },
    },
  };

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className
      )}
    >
      {!reduce && (
        <>
          <motion.div
            className="ambient-orb ambient-orb-a"
            initial="initial"
            animate="animate"
            variants={variants}
          />
          <motion.div
            className="ambient-orb ambient-orb-b"
            initial="initial"
            animate="animate"
            variants={variantsB}
          />
          <motion.div
            className="ambient-line"
            initial="initial"
            animate="animate"
            variants={lineVariants}
          />
        </>
      )}
    </div>
  );
}