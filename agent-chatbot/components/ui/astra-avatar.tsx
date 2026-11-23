"use client";

import React from "react";
import dynamic from "next/dynamic";

const AstraAvatarInner = dynamic(() => import("./astra-avatar-inner"), {
  ssr: false,
  loading: () => (
    <div
      className="rounded-full bg-gradient-to-tr from-purple-500 via-indigo-500 to-pink-500 animate-pulse flex-shrink-0"
      style={{ width: 26, height: 26 }}
    />
  ),
});

export type AstraAvatarAnimation =
  | "idle"
  | "thinking"
  | "listening"
  | "waking"
  | "sleeping"
  | "searching"
  | "working"
  | "excited"
  | "happy"
  | "curious"
  | "confused";

export type AstraAvatarExpression =
  | "neutral"
  | "intro-face"
  | "upward-side-glance"
  | "downward-gaze"
  | "skeptical-right"
  | "small-attentive"
  | "wide-downward-gaze"
  | "surprised-left"
  | "sleepy-squint"
  | "angry-right"
  | "curious-left"
  | "asymmetric-down-right"
  | "attentive-left"
  | "joyful-wide"
  | "eyes-closed"
  | "joyful-down-right"
  | "skeptical-left"
  | "far-right-glance"
  | "angry-left"
  | "playful-right"
  | "asymmetric-up-left"
  | "gentle-downward-gaze"
  | "wide-down-left"
  | "surprised-wide-left"
  | "drowsy-closed"
  | "suspicious-right"
  | "shy-downward"
  | "angry-brows"
  | "uneasy-left";

export interface AstraAvatarProps {
  size?: number | string;
  animation?: AstraAvatarAnimation;
  expression?: AstraAvatarExpression;
  bodyColor?: string;
  className?: string;
}

export function AstraAvatar({
  size = 28,
  animation = "idle",
  expression,
  bodyColor,
  className = "",
}: AstraAvatarProps) {
  return (
    <div className="inline-flex items-center justify-center flex-shrink-0 select-none">
      <AstraAvatarInner
        size={size}
        animation={animation}
        expression={expression}
        bodyColor={bodyColor}
        className={className}
      />
    </div>
  );
}
