"use client";

import React from "react";

interface SkeletonProps {
  className?: string;
}

/**
 * Fixed-dimension skeleton placeholder to prevent Cumulative Layout Shift (CLS).
 */
export function Skeleton({ className = "h-4 w-full" }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-md bg-neutral-200/80 dark:bg-neutral-800/80 ${className}`}
    />
  );
}

export function CardSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading content"
      className="min-h-[132px] rounded-2xl border border-neutral-200/70 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900"
    >
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-5 w-2/5" />
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
      <Skeleton className="mt-3 h-4 w-4/5" />
      <Skeleton className="mt-2 h-4 w-3/5" />
    </div>
  );
}
