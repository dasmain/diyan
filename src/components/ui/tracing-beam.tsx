"use client";

import { cn } from "@/lib/utils";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

export function TracingBeam({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start center", "end center"],
  });

  const contentRef = useRef<HTMLDivElement>(null);
  const [svgHeight, setSvgHeight] = useState(0);

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    const observer = new ResizeObserver(() => setSvgHeight(content.offsetHeight));
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  const progress = useSpring(scrollYProgress, { stiffness: 500, damping: 80 });
  const shipY = useTransform(progress, [0, 1], [0, svgHeight]);
  // follow the bend in the beam's path
  const bend = svgHeight * 0.8;
  const shipX = useTransform(shipY, [bend, bend + 24], [19, 1]);
  const trailStart = useTransform(shipY, (y) => y - 260);

  return (
    <motion.div
      ref={ref}
      className={cn("relative mx-auto h-full w-full max-w-4xl", className)}
    >
      <div className="absolute -left-4 top-3 md:-left-12">
        <div className="ml-[27px] flex h-4 w-4 items-center justify-center rounded-full border border-white/20 shadow-sm">
          <div className="h-2 w-2 rounded-full border border-cyan-accent bg-cyan-accent" />
        </div>
        <svg
          viewBox={`0 0 20 ${svgHeight}`}
          width="20"
          height={svgHeight}
          className="ml-4 block"
          aria-hidden
        >
          <motion.path
            d={`M 1 0V -36 l 18 24 V ${svgHeight * 0.8} l -18 24V ${svgHeight}`}
            fill="none"
            stroke="#9091A0"
            strokeOpacity="0.16"
          />
          <motion.path
            d={`M 1 0V -36 l 18 24 V ${svgHeight * 0.8} l -18 24V ${svgHeight}`}
            fill="none"
            stroke="url(#gradient)"
            strokeWidth="1.25"
            className="motion-reduce:hidden"
          />
          <defs>
            <motion.linearGradient
              id="gradient"
              gradientUnits="userSpaceOnUse"
              x1="0"
              x2="0"
              y1={trailStart}
              y2={shipY}
            >
              <stop stopColor="#AE48FF" stopOpacity="0" />
              <stop offset="0.6" stopColor="#6344F5" />
              <stop offset="1" stopColor="#18CCFC" />
              <stop offset="1" stopColor="#18CCFC" stopOpacity="0" />
            </motion.linearGradient>
          </defs>
        </svg>
        <motion.div
          className="absolute left-4 top-4 motion-reduce:hidden"
          style={{ x: shipX, y: shipY }}
          aria-hidden
        >
          <svg
            viewBox="0 0 12 22"
            className="block w-3 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_6px_#22d3ee]"
          >
            <path d="M4 7 L6 0 L8 7 Z" fill="#7C3AED" />
            <path d="M0 9 L3 6 L3 12 Z M12 9 L9 6 L9 12 Z" fill="#22D3EE" />
            <path d="M3 6 H9 V14 Q9 19 6 22 Q3 19 3 14 Z" fill="#E2E8F0" />
            <circle cx="6" cy="13" r="1.4" fill="#0B0D2B" />
          </svg>
        </motion.div>
      </div>
      <div ref={contentRef}>{children}</div>
    </motion.div>
  );
}
