"use client";

import {
  Users,
  CreditCard,
  Wallet,
  CalendarCheck,
  BellRing,
  BarChart3,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

export function MarketingFeatures() {
  const capabilities = [
    {
      number: "01",
      title: "Member Management",
      description: "Complete profiles, emergency contacts, registration histories, and lifecycle records in one directory.",
      icon: Users,
    },
    {
      number: "02",
      title: "Membership Management",
      description: "Define package tiers, flexible durations, freeze requests, and automatic status updates with zero manual calculations.",
      icon: CreditCard,
    },
    {
      number: "03",
      title: "Billing & Collections",
      description: "Track payments across UPI, cash, and cards. Manage partial installments, settle outstanding dues, and generate receipts.",
      icon: Wallet,
    },
    {
      number: "04",
      title: "Floor Attendance",
      description: "Fast front-desk check-in and membership verification. Monitor floor capacity and member frequency in real time.",
      icon: CalendarCheck,
    },
    {
      number: "05",
      title: "Renewals & Retention",
      description: "Gentle, automated expiration tracking. Follow up before memberships lapse to sustain predictable revenue.",
      icon: BellRing,
    },
    {
      number: "06",
      title: "Reports & Analytics",
      description: "Visual revenue trends, peak traffic breakdown by shift, and exportable financial audits whenever you need them.",
      icon: BarChart3,
    },
  ];

  return (
    <section id="features" className="relative py-28 sm:py-36 bg-[#FDFBF7] text-[#1A1815] border-t border-[#E8E2D9]">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 lg:px-12">
        
        {/* Header */}
        <div className="max-w-2xl space-y-4 mb-20 scroll-reveal">
          <span className="text-[11px] uppercase tracking-[0.25em] font-medium text-[#8E735B]">
            Capabilities
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-normal font-serif text-[#1A1815] leading-tight">
            Designed for purpose, <br />
            <span className="italic text-[#8E735B]">built for clarity.</span>
          </h2>
          <p className="text-sm sm:text-base text-[#7D756C] font-light leading-relaxed">
            Essential operational modules engineered with quiet sophistication to support your team each day.
          </p>
        </div>

        {/* Minimal Editorial Grid — Clean, Light, Spacious */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-16 border-t border-[#E8E2D9] pt-16">
          {capabilities.map((item, idx) => {
            const Icon = item.icon;
            const delayClass = idx % 3 === 0 ? "scroll-delay-100" : idx % 3 === 1 ? "scroll-delay-200" : "scroll-delay-300";
            return (
              <div key={item.number} className={`space-y-4 group scroll-reveal ${delayClass}`}>
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-full bg-[#FAF8F5] border border-[#E8E2D9] flex items-center justify-center text-[#8E735B] transition-colors group-hover:border-[#8E735B] group-hover:text-[#1A1815]">
                    <Icon size={18} className="stroke-[1.5]" />
                  </div>
                  <span className="font-serif text-xs text-[#A39B91]">
                    {item.number}
                  </span>
                </div>

                <h3 className="text-base font-semibold tracking-wide text-[#1A1815]">
                  {item.title}
                </h3>

                <p className="text-xs sm:text-sm text-[#7D756C] font-light leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Minimal CTA link */}
        <div className="pt-20 border-t border-[#E8E2D9] mt-20 flex flex-col sm:flex-row items-baseline justify-between gap-6">
          <div>
            <p className="text-base font-serif text-[#1A1815]">
              Ready to see Gymcore in action?
            </p>
            <p className="text-xs text-[#7D756C] font-light">
              Experience the operator console directly with our interactive walkthrough.
            </p>
          </div>

          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] font-medium text-[#1A1815] hover:text-[#8E735B] transition-colors border-b border-[#1A1815] pb-1"
          >
            <span>Open Console</span>
            <ArrowRight size={13} className="stroke-[1.5]" />
          </Link>
        </div>

      </div>
    </section>
  );
}
