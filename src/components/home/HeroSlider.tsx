import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles, MapPin, ShieldCheck, Truck } from "lucide-react";

const HERO_PANELS = [
  {
    src: "/asset/80772648-ba30-4794-a044-2de173b5fc1f.jpg",
    alt: "Chioma Two-Tone Executive Pencil Dress in deep oxblood and blush",
  },
  {
    src: "/asset/e0fed1d5-a8e8-4885-8107-9691b7d276f1.jpg",
    alt: "Zikora Royal Neckline Embroidered Boubou in imperial wine",
  },
  {
    src: "/asset/e6c184be-8f8e-462c-bcc0-824700c80949.jpg",
    alt: "Ezinne Greek-Key Rhinestone Silk Palazzo Set in emerald green",
  },
  {
    src: "/asset/3d8975d6-2641-4931-8c6a-06a95c78f70a.jpg",
    alt: "Adanna Leopard-Lapel Draped Boubou Gown",
  },
  {
    src: "/asset/e4d7f17d-8245-4ddc-8fb5-0218603555e3.jpg",
    alt: "The Arubekee Leather Vanity Box Crossbody Bag",
  },
  {
    src: "/asset/58874f57-e431-4b59-b12e-81eb4642f2b2.jpg",
    alt: "Adaora Tie-Waist Blouse & Geometric Palazzo Set",
  },
];

/**
 * Editorial full-bleed hero with 2x seamless horizontal panning fashion portraits,
 * feathered seams, atmospheric dark contrast scrims, and left-aligned storefront copy.
 */
export function HeroSlider() {
  return (
    <section className="relative w-full overflow-hidden bg-[#1D110B] min-h-[560px] sm:min-h-[600px] md:h-[580px] lg:h-[630px]">
      {/* 1. SEAMLESS 2X INFINITE HORIZONTAL PANNING BACKGROUND */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="animate-hero-pan h-full">
          {[0, 1].map((dupIdx) =>
            HERO_PANELS.map((panel, idx) => (
              <div
                key={`${dupIdx}-${idx}`}
                className="relative -ml-20 h-full w-[82vw] shrink-0 overflow-hidden sm:w-[54vw] md:w-[42vw] lg:w-[34vw]"
                style={{
                  maskImage:
                    "linear-gradient(to right, transparent 0px, rgba(0, 0, 0, 0.25) 22px, rgba(0, 0, 0, 0.7) 50px, black 80px, black 100%)",
                  WebkitMaskImage:
                    "linear-gradient(to right, transparent 0px, rgba(0, 0, 0, 0.25) 22px, rgba(0, 0, 0, 0.7) 50px, black 80px, black 100%)",
                }}
              >
                <Image
                  src={panel.src}
                  alt={panel.alt}
                  fill
                  priority={dupIdx === 0 && idx === 0}
                  loading={dupIdx === 0 ? "eager" : "lazy"}
                  sizes="(max-width: 640px) 82vw, (max-width: 768px) 54vw, (max-width: 1024px) 42vw, 34vw"
                  className="object-cover object-top"
                />
              </div>
            ))
          )}
        </div>
      </div>

      {/* 2. LAYERED DEPTH, GLOW & ARCHITECTURAL SHEEN OVERLAYS */}
      {/* Contrast gradient scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#180D08]/95 via-[#23140D]/68 to-[#180D08]/30 md:bg-gradient-to-r md:from-[#180D08]/92 md:via-[#23140D]/58 md:to-[#180D08]/20"
      />
      {/* Warm radial rim glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_78%_30%,rgba(192,86,33,0.16),transparent_62%)]"
      />
      {/* Subtle 1px top highlight line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FDFBF7]/25 to-transparent"
      />

      {/* 3. FOREGROUND COPY & CTA LAYOUT */}
      <div className="relative z-10 mx-auto flex h-full max-w-[1360px] flex-col justify-end px-4 pt-36 pb-9 sm:px-8 md:justify-center md:py-12 lg:px-10">
        <div className="max-w-xl text-[#FDFBF7]">
          {/* Provenance Tag */}
          <div className="mb-3.5 inline-flex items-center gap-2 rounded-sm border border-[#FDFBF7]/20 bg-[#180D08]/60 px-3 py-1 text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-gold-light backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-gold shrink-0" />
            <span>Crafted in Aba, Abia State</span>
          </div>

          <h1 className="font-serif text-[32px] font-bold leading-[1.08] tracking-[-0.01em] text-[#FDFBF7] [text-shadow:0_2px_18px_rgba(0,0,0,0.45)] sm:text-[44px] lg:text-[52px]">
            Contemporary African luxury, tailored for every milestone.
          </h1>

          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#FDFBF7]/90 [text-shadow:0_1px_12px_rgba(0,0,0,0.4)] sm:mt-4 sm:text-base">
            Ready-to-wear dresses, architectural leather mules, structured bags, and polished co-ords. Designed for the discerning Nigerian woman who values flawless seams, breathable luxury fabrics, and understated poise.
          </p>

          {/* CTAs */}
          <div className="mt-6 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
            <Link
              href="/collections/new-arrivals"
              className="group inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-md bg-[#C05621] px-6 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-lg transition-all hover:bg-[#B7410E] active:scale-[0.98] sm:h-[52px] sm:w-auto sm:min-w-[230px] sm:text-[13px]"
            >
              <span className="whitespace-nowrap">Explore New Drops</span>
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>

            <Link
              href="/collections/occasion-wear"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-md border border-[#FDFBF7]/35 bg-[#180D08]/45 px-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#FDFBF7] backdrop-blur-sm transition-all hover:border-[#FDFBF7]/65 hover:bg-[#FDFBF7]/15 active:scale-[0.98] sm:h-[52px] sm:w-auto sm:text-[13px]"
            >
              <span className="whitespace-nowrap">Occasion &amp; Weekend Wear</span>
            </Link>
          </div>

          {/* Trust Indicators */}
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#FDFBF7]/15 pt-4 text-[11px] text-[#FDFBF7]/85 [text-shadow:0_1px_8px_rgba(0,0,0,0.45)] sm:grid-cols-3 sm:gap-4 sm:text-xs">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 shrink-0 text-gold-light" />
              <span>Nationwide Express Transit</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-gold-light" />
              <span>Free Aba Boutique Pickup</span>
            </div>
            <div className="col-span-2 flex items-center gap-2 sm:col-span-1">
              <ShieldCheck className="h-4 w-4 shrink-0 text-gold-light" />
              <span>Verified Leather &amp; Crepe</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
