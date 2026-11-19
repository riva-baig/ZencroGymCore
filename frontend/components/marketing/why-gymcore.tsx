"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function MarketingWhyGymcore() {
  const pillars = [
    {
      title: "Organised from Day One",
      text: "Say goodbye to lost paper slips, forgotten dues, and disjointed chat reminders. All member logs and payments live in one calm, searchable environment.",
    },
    {
      title: "Financial Certainty",
      text: "See exact income collections by shift, payment channel, and upcoming dues without spending late nights balancing ledgers.",
    },
    {
      title: "Protected Access Control",
      text: "Verify active passes in milliseconds. Automatically flag expired memberships while empowering managers with authorized override exceptions.",
    },
    {
      title: "Role-Based Delegation",
      text: "Empower front desk staff to register members and collect dues while keeping your financial statements and gym settings confidential.",
    },
  ];

  return (
    <section id="why-gymcore" className="relative py-28 sm:py-36 bg-[#FDFBF7] text-[#1A1815] border-t border-[#E8E2D9]">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 lg:px-12">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start">
          
          {/* Left Column: Editorial Statement */}
          <div className="lg:col-span-5 space-y-6 scroll-reveal">
            <span className="text-[11px] uppercase tracking-[0.25em] font-medium text-[#8E735B]">
              Why Gymcore
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-normal font-serif text-[#1A1815] leading-[1.18]">
              Simplify <br />
              <span className="italic text-[#8E735B]">how you operate.</span>
            </h2>

            <p className="text-sm sm:text-base text-[#7D756C] font-light leading-relaxed">
              Every detail is tuned for speed at reception and serenity for the gym owner.
              You build the training culture — Gymcore takes care of the operational foundations.
            </p>

            <div className="pt-4">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] font-medium text-[#1A1815] hover:text-[#8E735B] transition-colors border-b border-[#1A1815] pb-1"
              >
                <span>Discover the platform</span>
                <ArrowRight size={13} className="stroke-[1.5]" />
              </Link>
            </div>
          </div>

          {/* Right Column: 4 Clean Pillars */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-12 border-t lg:border-t-0 lg:border-l border-[#E8E2D9] pt-12 lg:pt-0 lg:pl-12">
            {pillars.map((item, idx) => {
              const delayClass = idx % 2 === 0 ? "scroll-delay-200" : "scroll-delay-300";
              return (
                <div key={item.title} className={`space-y-3 scroll-reveal ${delayClass}`}>
                  <span className="font-serif text-lg text-[#8E735B]">
                    0{idx + 1}
                  </span>
                  <h3 className="text-sm font-semibold tracking-wide text-[#1A1815]">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#7D756C] font-light leading-relaxed">
                    {item.text}
                  </p>
                </div>
              );
            })}
          </div>

        </div>

      </div>
    </section>
  );
}
