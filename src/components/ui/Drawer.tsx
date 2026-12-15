'use client';

import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  position?: "left" | "right" | "bottom";
  variant?: "default" | "glass";
  animation?: "slide" | "fold";
  hideHeader?: boolean;
  className?: string;
}

export function Drawer({
  isOpen,
  onClose,
  title,
  description,
  children,
  position = "right",
  variant = "default",
  animation = "slide",
  hideHeader = false,
  className,
}: DrawerProps) {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isVisible, setIsVisible] = useState(false);
  const isFold = animation === "fold";
  const closeDurationMs = isFold ? 650 : 320;

  useEffect(() => {
    let rafId: number | undefined;
    let unmountTimer: ReturnType<typeof setTimeout> | undefined;

    if (isOpen) {
      setShouldRender(true);
      rafId = requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsVisible(true);
        });
      });
    } else {
      setIsVisible(false);
      unmountTimer = setTimeout(() => {
        setShouldRender(false);
      }, closeDurationMs);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (unmountTimer) clearTimeout(unmountTimer);
    };
  }, [isOpen, closeDurationMs]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!shouldRender) return null;

  const isGlass = variant === "glass";

  const positionLayoutClasses = {
    right: "top-0 right-0 h-full w-full max-w-md border-l",
    left: "top-0 left-0 h-full w-full max-w-sm border-r",
    bottom: "bottom-0 left-0 right-0 max-h-[85vh] w-full border-t",
  };

  const foldOriginClasses = {
    right: "origin-top-right",
    left: "origin-top-left",
    bottom: "origin-bottom",
  };

  const transformClasses = isFold
    ? {
        right: isVisible
          ? "opacity-100 scale-x-100 scale-y-100 translate-x-0 translate-y-0 rounded-bl-none"
          : "opacity-0 scale-x-[0.58] scale-y-[0.28] translate-x-2 -translate-y-2 rounded-bl-[120px]",
        left: isVisible
          ? "opacity-100 scale-x-100 scale-y-100 translate-x-0 translate-y-0 rounded-br-none"
          : "opacity-0 scale-x-[0.58] scale-y-[0.28] -translate-x-2 -translate-y-2 rounded-br-[120px]",
        bottom: isVisible
          ? "opacity-100 scale-y-100 translate-y-0"
          : "opacity-0 scale-y-50 translate-y-4",
      }
    : {
        right: isVisible ? "translate-x-0" : "translate-x-full",
        left: isVisible ? "translate-x-0" : "-translate-x-full",
        bottom: isVisible ? "translate-y-0" : "translate-y-full",
      };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 transition-opacity ease-out",
          isFold ? "duration-[650ms]" : "duration-300",
          isGlass
            ? "bg-obsidian/45 backdrop-blur-md"
            : "bg-obsidian/60 backdrop-blur-xs",
          isVisible ? "opacity-100" : "opacity-0"
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Surface */}
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "fixed z-10 flex flex-col overflow-hidden",
          isFold
            ? cn(
                "transition-all duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,opacity]",
                foldOriginClasses[position]
              )
            : "transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          isGlass
            ? "bg-[#FAF6F0]/80 backdrop-blur-2xl border-white/60 shadow-[-20px_0_60px_rgba(24,21,20,0.28)]"
            : "bg-ivory border-stone-line shadow-floating",
          positionLayoutClasses[position],
          transformClasses[position],
          className
        )}
      >
        {/* Subtle Glass Ambient Sheen */}
        {isGlass && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-gold/20 blur-3xl" />
            <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-oxblood/10 blur-3xl" />
          </div>
        )}

        {/* Default Header (unless hidden by custom layout) */}
        {!hideHeader && (
          <div
            className={cn(
              "relative z-10 flex items-center justify-between border-b px-5 py-4",
              isGlass
                ? "border-white/50 bg-white/40 backdrop-blur-md"
                : "border-stone-line bg-ivory-warm"
            )}
          >
            <div>
              {title && (
                <h2 className="font-serif text-xl font-normal text-obsidian tracking-tight">
                  {title}
                </h2>
              )}
              {description && (
                <p className="text-xs text-obsidian-muted mt-0.5">{description}</p>
              )}
            </div>
            <button
              onClick={onClose}
              aria-label="Close drawer"
              className={cn(
                "p-2 transition-all rounded-full",
                isGlass
                  ? "bg-white/60 hover:bg-white text-obsidian border border-white/80 shadow-xs"
                  : "text-obsidian-subtle hover:text-obsidian hover:bg-ivory-muted"
              )}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Scrollable Content Body */}
        <div className="relative z-10 flex-1 overflow-y-auto p-5 sm:p-6">
          {children}
        </div>
      </div>
    </div>
  );
}
