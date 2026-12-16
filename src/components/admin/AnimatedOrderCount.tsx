'use client';

import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

export interface AnimatedOrderCountProps {
  totalCount: number;
  unfulfilledCount: number;
  loaded?: boolean;
  compact?: boolean;
  className?: string;
}

/**
 * Modern slot-rolling animated counter pill for the Admin Orders navigation tabs.
 * Highlights in warm amber-orange when unfulfilled orders exist, calm emerald when all
 * orders are fulfilled, and muted frosted glass when empty.
 */
export function AnimatedOrderCount({
  totalCount,
  unfulfilledCount,
  loaded = false,
  compact = false,
  className,
}: AnimatedOrderCountProps) {
  const [displayedCount, setDisplayedCount] = useState(totalCount);
  const [outgoingCount, setOutgoingCount] = useState<number | null>(null);
  const [direction, setDirection] = useState<'up' | 'down'>('up');
  const [isBumping, setIsBumping] = useState(false);

  const hasSyncedInitialRef = useRef(false);
  const rollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bumpTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!loaded) return;

    if (!hasSyncedInitialRef.current) {
      hasSyncedInitialRef.current = true;
      setDisplayedCount(totalCount);
      return;
    }

    if (totalCount !== displayedCount) {
      if (rollTimerRef.current) clearTimeout(rollTimerRef.current);
      if (bumpTimerRef.current) clearTimeout(bumpTimerRef.current);

      setDirection(totalCount > displayedCount ? 'up' : 'down');
      setOutgoingCount(displayedCount);
      setDisplayedCount(totalCount);
      setIsBumping(true);

      rollTimerRef.current = setTimeout(() => {
        setOutgoingCount(null);
      }, 440);

      bumpTimerRef.current = setTimeout(() => {
        setIsBumping(false);
      }, 650);
    }
  }, [totalCount, loaded, displayedCount]);

  useEffect(() => {
    return () => {
      if (rollTimerRef.current) clearTimeout(rollTimerRef.current);
      if (bumpTimerRef.current) clearTimeout(bumpTimerRef.current);
    };
  }, []);

  if (compact && (!loaded || totalCount === 0)) {
    return null;
  }

  if (!loaded) {
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-5 min-w-[26px] items-center justify-center rounded-full border border-white/15 bg-white/10 px-2 text-[10px] font-mono text-stone-400 animate-pulse"
      >
        –
      </span>
    );
  }

  const hasUnfulfilled = totalCount > 0 && unfulfilledCount > 0;
  const hasFulfilledOnly = totalCount > 0 && unfulfilledCount === 0;

  const toneClasses = hasUnfulfilled
    ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-stone-950 border-amber-300/85 shadow-[0_0_16px_rgba(245,158,11,0.45)] font-bold'
    : hasFulfilledOnly
    ? 'bg-emerald-400/20 text-emerald-200 border-emerald-400/45 shadow-[0_0_10px_rgba(52,211,153,0.18)] font-semibold'
    : 'bg-white/10 text-stone-300 border-white/20 font-medium';

  const statusTooltip = hasUnfulfilled
    ? `${unfulfilledCount} awaiting fulfillment • ${totalCount} total order${totalCount === 1 ? '' : 's'}`
    : totalCount > 0
    ? `${totalCount} order${totalCount === 1 ? '' : 's'} (all fulfilled)`
    : 'No orders yet';

  return (
    <span
      title={statusTooltip}
      aria-label={statusTooltip}
      className={cn(
        'relative inline-flex items-center justify-center gap-1 rounded-full border font-mono tabular-nums select-none transition-all duration-500 ease-out',
        compact
          ? 'h-[18px] min-w-[18px] px-1 text-[9px] leading-none'
          : 'h-[22px] min-w-[26px] px-2 text-[10px] leading-none',
        toneClasses,
        isBumping ? 'scale-110' : 'scale-100',
        className
      )}
    >
      {/* Subtle pulsing beacon when unfulfilled orders await action */}
      {hasUnfulfilled && !compact && (
        <span className="relative flex h-1.5 w-1.5 shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-stone-950/60" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-stone-950" />
        </span>
      )}

      {/* Expanding celebratory halo ring on new order arrival */}
      {isBumping && hasUnfulfilled && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-amber-300/75 animate-ping"
        />
      )}

      {/* Rolling slot number container */}
      <span className="relative inline-flex h-[1.15em] items-center justify-center overflow-hidden">
        {/* Invisible sizer keeps exact horizontal width smooth */}
        <span className="invisible px-0.5" aria-hidden="true">
          {displayedCount}
        </span>

        {outgoingCount !== null && (
          <span
            key={`out-${outgoingCount}`}
            aria-hidden="true"
            className={cn(
              'absolute inset-0 flex items-center justify-center',
              direction === 'up' ? 'animate-count-out-up' : 'animate-count-out-down'
            )}
          >
            {outgoingCount}
          </span>
        )}

        <span
          key={`in-${displayedCount}`}
          className={cn(
            'absolute inset-0 flex items-center justify-center',
            outgoingCount !== null &&
              (direction === 'up' ? 'animate-count-in-up' : 'animate-count-in-down')
          )}
        >
          {displayedCount}
        </span>
      </span>
    </span>
  );
}
