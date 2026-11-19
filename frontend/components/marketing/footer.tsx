"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

export function MarketingFooter() {
  return (
    <footer className="relative bg-[#FAF8F5] text-[#1A1815] border-t border-[#E8E2D9] pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-[#E8E2D9]">
          
          {/* Brand Column */}
          <div className="md:col-span-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative h-8 w-8 rounded-full overflow-hidden border border-[#E8E2D9]">
                <Image
                  src="/images/zencro-logo.jpg"
                  alt="Zencro Digital"
                  width={32}
                  height={32}
                  className="object-cover"
                />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-[10px] uppercase tracking-[0.22em] font-medium text-[#8E735B]">
                  Zencro Digital
                </span>
                <span className="text-sm font-semibold tracking-widest uppercase text-[#1A1815]">
                  Gymcore
                </span>
              </div>
            </div>

            <p className="text-xs text-[#7D756C] font-light max-w-sm leading-relaxed">
              Subtle, elegant gym management software designed for modern fitness spaces,
              boutique clubs, and athletics centers.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#1A1815]">
              Navigation
            </h4>
            <ul className="space-y-2 text-xs text-[#7D756C] font-light">
              <li>
                <a href="#hero" className="hover:text-[#1A1815] transition-colors">
                  Overview
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-[#1A1815] transition-colors">
                  Platform
                </a>
              </li>
              <li>
                <a href="#showcase" className="hover:text-[#1A1815] transition-colors">
                  Experience
                </a>
              </li>
              <li>
                <a href="#why-gymcore" className="hover:text-[#1A1815] transition-colors">
                  Why Gymcore
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-[#1A1815] transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Portal Link */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#1A1815]">
              Client Access
            </h4>
            <div className="space-y-3 text-xs text-[#7D756C] font-light">
              <p>Already running your facility on Gymcore?</p>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs uppercase tracking-[0.14em] font-medium border border-[#1A1815] text-[#1A1815] hover:bg-[#1A1815] hover:text-[#FAF8F5] transition-all"
              >
                <span>Operator Login</span>
                <ArrowUpRight size={12} className="stroke-[1.5]" />
              </Link>
            </div>
          </div>

        </div>

        {/* Bottom Strip */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#A39B91] gap-4 font-light">
          <p>© 2026 Zencro Digital. All Rights Reserved.</p>
          <p className="text-[11px]">
            Gymcore — Stronger Business. Healthier Community.
          </p>
        </div>

      </div>
    </footer>
  );
}
