'use client';

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { 
  ShoppingBag, 
  Heart, 
  Search, 
  Menu, 
  X, 
  ShieldCheck, 
  MessageCircle, 
  ChevronRight,
  Sparkles 
} from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { ModernSearchBar } from "@/components/layout/ModernSearchBar";

export function Header() {
  const { totalQuantity, openCart } = useCart();
  const { totalWishlistCount } = useWishlist();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [menuContentVisible, setMenuContentVisible] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let rafId: number | undefined;
    if (isMobileMenuOpen) {
      rafId = requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setMenuContentVisible(true);
        });
      });
    } else {
      setMenuContentVisible(false);
    }
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isMobileMenuOpen]);

  const navigationCategories = [
    { name: "New Arrivals", href: "/collections/new-arrivals", highlight: true },
    { name: "Clothing", href: "/categories/clothing" },
    { name: "Shoes", href: "/categories/shoes" },
    { name: "Bags", href: "/categories/bags" },
    { name: "Accessories", href: "/categories/accessories" },
    { name: "Workwear", href: "/collections/workwear" },
    { name: "Weekend", href: "/collections/weekend-looks" },
    { name: "Occasion", href: "/collections/occasion-wear" },
    { name: "Sale", href: "/collections/sale", isSale: true },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(searchQuery.trim())}`;
      setIsSearchOpen(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-ivory/95 backdrop-blur-md border-b border-stone-line shadow-sm transition-all overflow-x-hidden">
        {/* Main Navbar */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-1.5 sm:gap-4 min-w-0">
            
            {/* Left: Brand Logo Starts Alone */}
            <div className="flex items-center min-w-0 shrink">
              <Link href="/" className="group flex items-center shrink-0" aria-label="ARUBEKEE COLLECTION SERVICES Home">
                {/* Mobile View: Monogram 'A' Mark */}
                <Image
                  src="/logo-mark.png"
                  alt="ARUBEKEE"
                  width={40}
                  height={40}
                  priority
                  className="h-9 w-9 object-contain sm:hidden transition-transform duration-200 group-hover:scale-105"
                />
                {/* Tablet & Desktop View: Full Brand Wordmark + Monogram */}
                <Image
                  src="/logo.png"
                  alt="ARUBEKEE COLLECTION SERVICES"
                  width={180}
                  height={90}
                  priority
                  className="hidden sm:block h-12 md:h-14 w-auto object-contain transition-opacity duration-200 group-hover:opacity-85"
                />
                <span className="sr-only">ARUBEKEE COLLECTION SERVICES</span>
              </Link>
            </div>

            {/* Center: Modern Search Bar (Prominent on Desktop) */}
            <div className="hidden lg:flex flex-1 max-w-lg mx-6">
              <ModernSearchBar variant="header" />
            </div>

            {/* Right: Desktop Actions + Mobile Hamburger Menu */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Desktop Wishlist & Shopping Bag */}
              <div className="hidden lg:flex items-center gap-3">
                <Link
                  href="/wishlist"
                  className="relative p-2.5 text-obsidian hover:text-oxblood transition-colors rounded-full hover:bg-sand-100"
                  aria-label="Wishlist"
                >
                  <Heart className="w-5 h-5 stroke-1.5" />
                  {totalWishlistCount > 0 && (
                    <span className="absolute top-1 right-1 bg-oxblood text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-fade-in shadow-xs">
                      {totalWishlistCount}
                    </span>
                  )}
                </Link>

                <button
                  onClick={openCart}
                  className="relative p-2.5 text-obsidian hover:text-oxblood transition-colors rounded-full hover:bg-sand-100"
                  aria-label="Shopping Bag"
                >
                  <ShoppingBag className="w-5 h-5 stroke-1.5" />
                  {totalQuantity > 0 && (
                    <span className="absolute top-1 right-1 bg-oxblood text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-fade-in shadow-xs">
                      {totalQuantity}
                    </span>
                  )}
                </button>
              </div>

              {/* Mobile / Tablet Hamburger Menu (Right Side) */}
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden relative p-2 -mr-1 text-obsidian hover:text-oxblood transition-colors shrink-0 rounded-lg hover:bg-sand-100"
                aria-label="Open menu"
              >
                <Menu className="w-6 h-6 stroke-1.5" />
                {(totalQuantity > 0 || totalWishlistCount > 0) && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-oxblood ring-2 ring-ivory" />
                )}
              </button>
            </div>
          </div>

          {/* Desktop Category Navigation */}
          <nav className="hidden lg:flex items-center justify-center gap-8 py-2.5 border-t border-stone-line/60">
            {navigationCategories.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`nav-link text-xs tracking-widest uppercase transition-colors ${
                  item.isSale
                    ? "text-oxblood font-bold"
                    : item.highlight
                    ? "text-obsidian font-bold"
                    : "text-obsidian-soft hover:text-oxblood"
                }`}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      {/* Search Overlay Modal */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-md p-4 flex items-start justify-center pt-16 sm:pt-24 animate-fade-in">
          <div className="bg-white rounded-2xl border-2 border-[#E5C7BC] shadow-floating p-6 sm:p-8 w-full max-w-2xl relative">
            <button
              onClick={() => setIsSearchOpen(false)}
              className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-900 rounded-full hover:bg-sand-100 transition-colors"
              aria-label="Close search"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-5">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-oxblood">
                  Curated Catalog Search
                </span>
                <h3 className="font-serif text-xl sm:text-2xl text-stone-900 font-normal mt-0.5">
                  What are you looking to wear?
                </h3>
              </div>

              {/* Modern Search Bar */}
              <ModernSearchBar
                variant="modal"
                autoFocus
                onSearchExecuted={() => setIsSearchOpen(false)}
              />

              {/* Trending Suggestion Chips */}
              <div className="flex flex-wrap gap-2 pt-2 items-center text-xs">
                <span className="font-bold uppercase tracking-wider text-stone-400 text-[10px]">Trending:</span>
                {[
                  "Aba Made Crepe",
                  "Two Piece Sets",
                  "Handcrafted Mules",
                  "Evening Jumpsuits",
                  "Tote Bags",
                  "Wedding Guest"
                ].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      window.location.href = `/search?q=${encodeURIComponent(tag)}`;
                      setIsSearchOpen(false);
                    }}
                    className="px-3 py-1.5 rounded-full bg-sand-100 hover:bg-oxblood hover:text-white text-stone-800 border border-[#E8DFD3] transition-all text-xs font-medium active:scale-95 shadow-xs"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Luxury Frosted Glass Mobile Navigation Drawer */}
      <Drawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        position="right"
        variant="glass"
        animation="fold"
        hideHeader
      >
        <div className="flex min-h-full flex-col justify-between space-y-6">
          <div className="space-y-6">
            {/* Frosted Glass Drawer Top Header with Logo & Circular Close Button */}
            <div
              className={`flex items-center justify-between pb-4 border-b border-obsidian/10 transition-all duration-500 ease-out ${
                menuContentVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
              }`}
              style={{ transitionDelay: menuContentVisible ? "80ms" : "0ms" }}
            >
              <Link
                href="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2.5"
              >
                <Image
                  src="/logo.png"
                  alt="ARUBEKEE COLLECTION SERVICES"
                  width={150}
                  height={75}
                  className="h-12 w-auto object-contain"
                />
              </Link>

              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close menu"
                className="w-9 h-9 rounded-full bg-white/70 hover:bg-white border border-white/90 text-obsidian hover:text-oxblood flex items-center justify-center shadow-sm transition-all duration-200 active:scale-95"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Store Actions (Search, Wishlist, Shopping Bag) in Frosted Glass Tiles */}
            <div
              className={`grid grid-cols-3 gap-2.5 transition-all duration-500 ease-out ${
                menuContentVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
              }`}
              style={{ transitionDelay: menuContentVisible ? "140ms" : "0ms" }}
            >
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsSearchOpen(true);
                }}
                className="group flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-2xl border border-white/80 bg-white/60 hover:bg-white/90 backdrop-blur-md text-obsidian hover:text-oxblood shadow-subtle hover:shadow-card transition-all duration-200 active:scale-95"
              >
                <Search className="w-4 h-4 text-oxblood transition-transform group-hover:scale-110" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Search</span>
              </button>

              <Link
                href="/wishlist"
                onClick={() => setIsMobileMenuOpen(false)}
                className="group relative flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-2xl border border-white/80 bg-white/60 hover:bg-white/90 backdrop-blur-md text-obsidian hover:text-oxblood shadow-subtle hover:shadow-card transition-all duration-200 active:scale-95"
              >
                <div className="relative">
                  <Heart className="w-4 h-4 text-oxblood transition-transform group-hover:scale-110" />
                  {totalWishlistCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 bg-oxblood text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                      {totalWishlistCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest">Wishlist</span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  openCart();
                }}
                className="group relative flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-2xl border border-white/80 bg-white/60 hover:bg-white/90 backdrop-blur-md text-obsidian hover:text-oxblood shadow-subtle hover:shadow-card transition-all duration-200 active:scale-95"
              >
                <div className="relative">
                  <ShoppingBag className="w-4 h-4 text-oxblood transition-transform group-hover:scale-110" />
                  {totalQuantity > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 bg-oxblood text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                      {totalQuantity}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest">Bag</span>
              </button>
            </div>

            {/* Category Navigation with Smooth Staggered Glass Rows */}
            <div className="space-y-1.5">
              <div className="px-1 pb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-obsidian-muted">
                Browse Collections
              </div>

              <div className="space-y-1">
                {navigationCategories.map((item, idx) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    style={{ transitionDelay: menuContentVisible ? `${190 + idx * 35}ms` : "0ms" }}
                    className={`group flex items-center justify-between px-3.5 py-3 rounded-xl border transition-all duration-500 ease-out ${
                      menuContentVisible
                        ? "opacity-100 translate-x-0 translate-y-0"
                        : "opacity-0 translate-x-3 -translate-y-1"
                    } ${
                      item.isSale
                        ? "bg-oxblood/10 border-oxblood/25 text-oxblood font-bold hover:bg-oxblood hover:text-white"
                        : item.highlight
                        ? "bg-white/70 border-gold/40 text-obsidian font-semibold hover:bg-white hover:border-oxblood/40"
                        : "bg-white/40 border-white/60 text-obsidian font-medium hover:bg-white/80 hover:border-white"
                    }`}
                  >
                    <span className="flex items-center gap-2 text-xs uppercase tracking-[0.14em]">
                      {item.highlight && <Sparkles className="w-3.5 h-3.5 text-gold shrink-0" />}
                      <span>{item.name}</span>
                    </span>
                    <ChevronRight className="w-4 h-4 opacity-55 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Concierge & Boutique Portal Footer Glass Card */}
          <div
            className={`pt-4 border-t border-obsidian/10 space-y-2.5 transition-all duration-500 ease-out ${
              menuContentVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
            }`}
            style={{ transitionDelay: menuContentVisible ? "340ms" : "0ms" }}
          >
            <Link
              href="/contact"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-between px-3.5 py-3 rounded-xl bg-white/60 hover:bg-white/90 border border-white/80 text-xs font-semibold uppercase tracking-wider text-obsidian hover:text-oxblood transition-all shadow-subtle"
            >
              <span className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-emerald-700" />
                <span>Store Hours &amp; Concierge</span>
              </span>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            </Link>

            <Link
              href="/admin"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-obsidian/5 hover:bg-obsidian/10 border border-obsidian/10 text-[11px] font-semibold uppercase tracking-wider text-obsidian-muted hover:text-obsidian transition-all"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-oxblood" />
                <span>Owner Admin Portal</span>
              </span>
              <ChevronRight className="w-3.5 h-3.5 opacity-50" />
            </Link>
          </div>
        </div>
      </Drawer>
    </>
  );
}

