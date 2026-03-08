"use client";

import { cva } from "class-variance-authority";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const morphingSquareVariants = cva("flex gap-2 items-center justify-center", {
  variants: {
    messagePlacement: {
      bottom: "flex-col",
      top: "flex-col-reverse",
      right: "flex-row",
      left: "flex-row-reverse",
    },
  },
  defaultVariants: {
    messagePlacement: "bottom",
  },
});

/**
 * MorphingSquare Component
 * @param {Object} props
 * @param {string} [props.message] - Loading message to display
 * @param {'top' | 'bottom' | 'left' | 'right'} [props.messagePlacement='bottom'] - Position of the message
 * @param {string} [props.className] - Additional CSS classes
 */
export function MorphingSquare({
  className,
  message,
  messagePlacement = "bottom",
  ...props
}) {
  return (
    <div className={cn(morphingSquareVariants({ messagePlacement }))}>
      <motion.div
        className={cn("w-10 h-10 bg-foreground", className)}
        animate={{
          borderRadius: ["6%", "50%", "6%"],
          rotate: [0, 180, 360],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        {...props}
      />
      {message && (
        <div className="text-muted-foreground font-medium">{message}</div>
      )}
    </div>
  );
}

export default MorphingSquare;
