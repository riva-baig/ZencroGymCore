"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { useSessionStore } from "@/lib/use-session-store";
import { useMounted } from "@/lib/use-mounted";
import { isDemoModeEnabled } from "@/lib/api-client";

export function MarketingNavbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const session = useSessionStore();
  const mounted = useMounted();
  const isDemo = mounted && isDemoModeEnabled();
  const hasAccess = mounted && (Boolean(session) || isDemo);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled
          ? "bg-[#FAF8F5]/92 backdrop-blur-md border-b border-[#E8E2D9] py-3.5 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
          : "bg-gradient-to-b from-black/50 via-black/20 to-transparent py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between">
          
          {/* BRAND: Zencro Digital | GYMCORE */}
          <Link href="/" className="flex items-center gap-3.5 group">
            <div className="relative h-9 w-9 rounded-full overflow-hidden border border-white/20 shadow-sm transition-transform duration-300 group-hover:scale-105">
              <Image
                src="/images/zencro-logo.jpg"
                alt="Zencro Digital"
                width={36}
                height={36}
                priority
                className="object-cover h-full w-full"
              />
            </div>

            <div className="flex items-baseline gap-2.5 anim-fade-nav">
              <span
                className={`text-[11px] uppercase tracking-[0.22em] font-medium transition-colors ${
                  isScrolled ? "text-[#7D756C]" : "text-[#F4EFE6]/75"
                }`}
              >
                Zencro Digital
              </span>
              <span
                className={`text-sm sm:text-base font-semibold tracking-[0.14em] uppercase transition-colors ${
                  isScrolled ? "text-[#1A1815]" : "text-[#F4EFE6]"
                }`}
              >
                Gymcore
              </span>
            </div>
          </Link>

          {/* MINIMAL NAVIGATION LINKS */}
          <nav className="hidden md:flex items-center gap-9 anim-fade-nav">
            <a
              href="#hero"
              className={`text-xs uppercase tracking-[0.18em] font-medium transition-colors ${
                isScrolled ? "text-[#7D756C] hover:text-[#1A1815]" : "text-[#F4EFE6]/80 hover:text-[#F4EFE6]"
              }`}
            >
              Overview
            </a>
            <a
              href="#features"
              className={`text-xs uppercase tracking-[0.18em] font-medium transition-colors ${
                isScrolled ? "text-[#7D756C] hover:text-[#1A1815]" : "text-[#F4EFE6]/80 hover:text-[#F4EFE6]"
              }`}
            >
              Platform
            </a>
            <a
              href="#showcase"
              className={`text-xs uppercase tracking-[0.18em] font-medium transition-colors ${
                isScrolled ? "text-[#7D756C] hover:text-[#1A1815]" : "text-[#F4EFE6]/80 hover:text-[#F4EFE6]"
              }`}
            >
              Experience
            </a>
            <a
              href="#why-gymcore"
              className={`text-xs uppercase tracking-[0.18em] font-medium transition-colors ${
                isScrolled ? "text-[#7D756C] hover:text-[#1A1815]" : "text-[#F4EFE6]/80 hover:text-[#F4EFE6]"
              }`}
            >
              Why Gymcore
            </a>
            <a
              href="#contact"
              className={`text-xs uppercase tracking-[0.18em] font-medium transition-colors ${
                isScrolled ? "text-[#7D756C] hover:text-[#1A1815]" : "text-[#F4EFE6]/80 hover:text-[#F4EFE6]"
              }`}
            >
              Contact
            </a>
          </nav>

          {/* UNDERSTATED ACTION BUTTON */}
          <div className="hidden sm:flex items-center gap-4 anim-fade-nav">
            <Link
              href={hasAccess ? "/dashboard" : "/login"}
              className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs uppercase tracking-[0.14em] font-medium transition-all duration-300 ${
                isScrolled
                  ? "border border-[#1A1815] text-[#1A1815] hover:bg-[#1A1815] hover:text-[#FAF8F5]"
                  : "border border-[#F4EFE6]/40 text-[#F4EFE6] backdrop-blur-xs hover:border-[#F4EFE6] hover:bg-[#F4EFE6] hover:text-[#1A1815]"
              }`}
            >
              <span>{hasAccess ? "Console" : "Sign In"}</span>
              <ArrowUpRight size={13} className="stroke-[1.5]" />
            </Link>
          </div>

          {/* MOBILE TOGGLE */}
          <div className="flex md:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 transition-colors ${
                isScrolled ? "text-[#1A1815]" : "text-[#F4EFE6]"
              }`}
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* MOBILE DRAWER */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pt-4 pb-6 px-6 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D9] shadow-xl space-y-4 animate-in fade-in slide-in-from-top-3">
            <nav className="flex flex-col space-y-3">
              <a
                href="#hero"
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs uppercase tracking-[0.16em] text-[#1A1815] font-medium py-1"
              >
                Overview
              </a>
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs uppercase tracking-[0.16em] text-[#1A1815] font-medium py-1"
              >
                Platform
              </a>
              <a
                href="#showcase"
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs uppercase tracking-[0.16em] text-[#1A1815] font-medium py-1"
              >
                Experience
              </a>
              <a
                href="#why-gymcore"
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs uppercase tracking-[0.16em] text-[#1A1815] font-medium py-1"
              >
                Why Gymcore
              </a>
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs uppercase tracking-[0.16em] text-[#1A1815] font-medium py-1"
              >
                Contact
              </a>
            </nav>

            <div className="pt-3 border-t border-[#E8E2D9]">
              <Link
                href={hasAccess ? "/dashboard" : "/login"}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-full text-xs uppercase tracking-[0.14em] font-medium bg-[#1A1815] text-[#FAF8F5]"
              >
                <span>{hasAccess ? "Open Console" : "Sign In"}</span>
                <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>
        )}

      </div>
    </header>
  );
}
