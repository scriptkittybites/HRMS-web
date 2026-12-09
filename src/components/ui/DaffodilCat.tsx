"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";

interface DaffodilCatProps {
  variant?: "welcome" | "badge";
  hovered?: boolean;
  className?: string;
}

export function DaffodilCat({
  variant = "welcome",
  hovered = false,
  className = "w-16 h-16",
}: DaffodilCatProps) {
  const prefersReducedMotion = useReducedMotion();
  const isWelcome = variant === "welcome";
  const gradId = useId();

  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="16" y1="12" x2="82" y2="84" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f5e2ba" />
          <stop offset="50%" stopColor="#d6b578" />
          <stop offset="100%" stopColor="#9c783e" />
        </linearGradient>
      </defs>

      {/* Subtle Architectural Halo Circle (Welcome Mode) */}
      {isWelcome && (
        <circle
          cx="48"
          cy="48"
          r="43"
          stroke={`url(#${gradId})`}
          strokeWidth="1"
          strokeOpacity="0.32"
          strokeDasharray="3 4"
        />
      )}

      {/* Graceful S-Curved Tail */}
      <motion.path
        d="M66 76 C80 74, 86 60, 79 49 C75 43, 70 46, 72 51"
        stroke={`url(#${gradId})`}
        strokeWidth="2.2"
        strokeLinecap="round"
        style={{ transformOrigin: "66px 76px" }}
        animate={
          prefersReducedMotion
            ? undefined
            : isWelcome
            ? { rotate: [0, 7, -4, 6, 0] }
            : { rotate: hovered ? [0, 11, -5, 8, 0] : 0 }
        }
        transition={{
          duration: isWelcome ? 2.6 : 0.85,
          repeat: isWelcome ? Infinity : 0,
          ease: "easeInOut",
        }}
      />

      {/* Sleek Seated Silhouette */}
      <path
        d="M32 54 C27.5 63, 28 74, 34 81 L62 81 C68 74, 68.5 63, 64 54"
        stroke={`url(#${gradId})`}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={`url(#${gradId})`}
        fillOpacity="0.06"
      />

      {/* Head & Pointed Ears (Perks on hover in badge mode) */}
      <motion.g
        style={{ transformOrigin: "48px 40px" }}
        animate={
          prefersReducedMotion
            ? undefined
            : !isWelcome && hovered
            ? { y: -2.5, scale: 1.05 }
            : { y: 0, scale: 1 }
        }
        transition={{ type: "spring", stiffness: 380, damping: 20 }}
      >
        <path
          d="M28 36 L24.5 13.5 L40 23.5 C45 21.5, 51 21.5, 56 23.5 L71.5 13.5 L68 36 C71 43.5, 66.5 52.5, 48 54 C29.5 52.5, 25 43.5, 28 36 Z"
          stroke={`url(#${gradId})`}
          strokeWidth="2.2"
          strokeLinejoin="round"
          fill={`url(#${gradId})`}
          fillOpacity="0.09"
        />

        {/* Delicate Inner Ear Lines */}
        <path
          d="M30 29.5 L28.5 19.5 L37 25.5"
          stroke={`url(#${gradId})`}
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.6"
        />
        <path
          d="M66 29.5 L67.5 19.5 L59 25.5"
          stroke={`url(#${gradId})`}
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.6"
        />

        {/* Expressive Almond Eyes with Gentle Blink */}
        <motion.g
          style={{ transformOrigin: "48px 37px" }}
          animate={
            prefersReducedMotion
              ? undefined
              : { scaleY: [1, 1, 0.08, 1, 1] }
          }
          transition={{
            duration: 3.2,
            times: [0, 0.43, 0.48, 0.53, 1],
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <ellipse cx="38.5" cy="36.8" rx="2.6" ry="2" fill={`url(#${gradId})`} />
          <ellipse cx="57.5" cy="36.8" rx="2.6" ry="2" fill={`url(#${gradId})`} />
          <circle cx="39.3" cy="36.2" r="0.65" fill="#faf6ee" />
          <circle cx="58.3" cy="36.2" r="0.65" fill="#faf6ee" />
        </motion.g>

        {/* Refined Nose & Muzzle */}
        <path
          d="M46.2 42.2 L49.8 42.2 L48 44.3 Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M44.5 46.2 Q48 48.2 51.5 46.2"
          stroke={`url(#${gradId})`}
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeOpacity="0.8"
        />

        {/* Fine Architectural Whiskers */}
        <path
          d="M20 39.5 L30.5 41.2 M19.5 44.5 L30.5 44.2 M76 39.5 L65.5 41.2 M76.5 44.5 L65.5 44.2"
          stroke={`url(#${gradId})`}
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeOpacity="0.65"
        />
      </motion.g>

      {/* Sculpted Tailored Brushed-Brass Bowtie */}
      <g>
        <path
          d="M48 56.5 L38 51.5 Q37 56.5 38 61.5 Z M48 56.5 L58 51.5 Q59 56.5 58 61.5 Z"
          fill={`url(#${gradId})`}
          fillOpacity="0.9"
          stroke={`url(#${gradId})`}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <circle cx="48" cy="56.5" r="2.2" fill="#f5e2ba" />
      </g>

      {/* Resting Left Paw */}
      <path
        d="M36 69 C36 74.5, 37.5 79.5, 41.5 81"
        stroke={`url(#${gradId})`}
        strokeWidth="2.1"
        strokeLinecap="round"
      />

      {/* Waving Right Paw */}
      <motion.g
        style={{ transformOrigin: "60px 67px" }}
        animate={
          prefersReducedMotion
            ? undefined
            : isWelcome
            ? { rotate: [0, -24, 6, -22, 4, 0] }
            : { rotate: hovered ? [0, -24, 8, -18, 0] : 0 }
        }
        transition={{
          duration: isWelcome ? 1.8 : 0.75,
          repeat: isWelcome ? Infinity : 0,
          repeatDelay: isWelcome ? 0.5 : 0,
          ease: "easeInOut",
        }}
      >
        <path
          d="M60 67 C63 60, 67.5 54, 71.5 50"
          stroke={`url(#${gradId})`}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="72.5" cy="49" r="2.6" fill={`url(#${gradId})`} />
      </motion.g>
    </svg>
  );
}
