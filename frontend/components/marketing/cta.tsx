"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function MarketingCTA() {
  return (
    <section id="contact" className="relative py-28 sm:py-36 bg-[#FAF8F5] text-[#1A1815] border-t border-[#E8E2D9]">
      <div className="max-w-4xl mx-auto px-6 sm:px-8 lg:px-12 text-center space-y-8 scroll-reveal">
        
        <span className="text-[11px] uppercase tracking-[0.25em] font-medium text-[#8E735B]">
          Begin Your Transition
        </span>

        <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-normal font-serif text-[#1A1815] leading-tight scroll-reveal scroll-delay-100">
          Built for your gym. <br />
          <span className="italic text-[#8E735B]">Designed for your growth.</span>
        </h2>

        <p className="text-sm sm:text-base text-[#7D756C] font-light max-w-xl mx-auto leading-relaxed scroll-reveal scroll-delay-200">
          Experience a smarter, simpler way to manage your gym with GYMCORE.
          Onboard your team in minutes.
        </p>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4 scroll-reveal scroll-delay-300">
          <Link
            href="/login"
            className="inline-flex items-center gap-3 px-8 py-4 rounded-full text-xs uppercase tracking-[0.16em] font-medium text-[#FAF8F5] bg-[#1A1815] hover:bg-[#8E735B] shadow-sm transition-all duration-300"
          >
            <span>Access Gymcore</span>
            <ArrowRight size={14} className="stroke-[1.5]" />
          </Link>
        </div>

        <p className="text-[11px] text-[#A39B91] tracking-wide pt-4">
          Dedicated Multi-Tenant Isolation • Instant Facility Setup • No Credit Card Required
        </p>

      </div>
    </section>
  );
}
