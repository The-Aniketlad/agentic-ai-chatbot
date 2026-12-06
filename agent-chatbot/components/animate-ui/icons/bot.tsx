"use client";

import React, { useEffect, useRef } from "react";
import { BotIcon, type BotIconHandle } from "@animateicons/react/lucide";

export interface BotProps {
  size?: number;
  color?: string;
  className?: string;
  animateOnHover?: boolean;
  animate?: boolean;
}

/**
 * Animated Lucide Bot icon (`@/components/animate-ui/icons/bot`)
 * Blinks eyes, wiggles antenna, and bobs cleanly on hover, tap, or active streaming.
 */
export function Bot({
  size = 16,
  color,
  className = "",
  animateOnHover = true,
  animate = false,
}: BotProps) {
  const iconRef = useRef<BotIconHandle>(null);

  useEffect(() => {
    if (!animate) return;
    iconRef.current?.startAnimation();
    const interval = setInterval(() => {
      iconRef.current?.startAnimation();
    }, 1200);
    return () => {
      clearInterval(interval);
      iconRef.current?.stopAnimation();
    };
  }, [animate]);

  // Brief friendly blink when a fresh assistant response badge mounts
  useEffect(() => {
    const t1 = setTimeout(() => iconRef.current?.startAnimation(), 120);
    const t2 = setTimeout(() => iconRef.current?.stopAnimation(), 1000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <span
      onMouseEnter={() => {
        if (animateOnHover) iconRef.current?.startAnimation();
      }}
      onMouseLeave={() => {
        if (animateOnHover && !animate) iconRef.current?.stopAnimation();
      }}
      onClick={() => iconRef.current?.startAnimation()}
      className={`inline-flex items-center justify-center shrink-0 cursor-pointer ${className}`}
    >
      <BotIcon
        ref={iconRef}
        size={size}
        duration={0.9}
        color={color}
      />
    </span>
  );
}
