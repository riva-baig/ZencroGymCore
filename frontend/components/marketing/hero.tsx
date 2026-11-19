"use client";

import Image from "next/image";
import { ArrowDown, ArrowRight } from "lucide-react";

export function MarketingHero() {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col justify-end pb-16 sm:pb-24 overflow-hidden"
    >
      {/* FULL-WIDTH CINEMATIC GYM PHOTOGRAPHY */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/hero-gym.jpg"
          alt="Refined Modern Gym Interior"
          fill
          priority
          className="object-cover object-center scale-100 transition-transform duration-1000"
        />
        {/* Soft, calm, photographic vignette overlay (warm neutral tone, not pure black) */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/25" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" />
      </div>

      {/* MINIMAL EDITORIAL CONTENT — GENEROUS NEGATIVE SPACE */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 w-full">
        <div className="max-w-2xl space-y-6 sm:space-y-8">
          
          {/* Subtle category line */}
          <div className="inline-block anim-reveal-1">
            <span className="text-[11px] uppercase tracking-[0.28em] font-medium text-[#F4EFE6]/70">
              Gym Management Software
            </span>
          </div>

          {/* Refined Headline: Calm, Serif, Editorial with staggered reveal */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-normal tracking-[-0.02em] text-[#F4EFE6] font-serif leading-[1.08]">
            <span className="block anim-reveal-2">Make room</span>
            <span className="block italic font-normal anim-reveal-3">for better.</span>
          </h1>

          {/* One short supporting sentence */}
          <p className="text-sm sm:text-base md:text-lg text-[#F4EFE6]/85 font-light leading-relaxed max-w-xl anim-reveal-4">
            Everything your gym needs to run smoothly, grow confidently and keep members moving.
          </p>

          {/* One understated call-to-action */}
          <div className="pt-2 flex items-center gap-6 anim-reveal-5">
            <a
              href="#features"
              className="group inline-flex items-center gap-3 px-6 py-3.5 rounded-full text-xs uppercase tracking-[0.16em] font-medium text-[#1A1815] bg-[#FAF8F5] hover:bg-[#F4EFE6] shadow-[0_4px_25px_rgba(0,0,0,0.15)] transition-all duration-300"
            >
              <span>Explore Gymcore</span>
              <ArrowRight size={14} className="stroke-[1.5] transition-transform duration-300 group-hover:translate-x-1" />
            </a>
          </div>

        </div>

        {/* BOTTOM SCROLL INDICATOR */}
        <div className="pt-16 sm:pt-20 flex items-center justify-between text-[#F4EFE6]/60 text-[11px] uppercase tracking-[0.22em] font-light anim-reveal-4">
          <a
            href="#intro"
            className="inline-flex items-center gap-2 hover:text-[#F4EFE6] transition-colors"
          >
            <span>Scroll</span>
            <ArrowDown size={12} className="stroke-[1.5] animate-bounce" />
          </a>

          <div className="hidden sm:flex items-center gap-6 text-[10px] text-[#F4EFE6]/50 tracking-[0.2em]">
            <span>Members</span>
            <span>•</span>
            <span>Attendance</span>
            <span>•</span>
            <span>Billing</span>
            <span>•</span>
            <span>Analytics</span>
          </div>
        </div>

      </div>
    </section>
  );
}
