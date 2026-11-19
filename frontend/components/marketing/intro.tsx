"use client";

export function MarketingIntro() {
  return (
    <section id="intro" className="relative py-28 sm:py-36 bg-[#FAF8F5] text-[#1A1815] border-t border-[#E8E2D9]">
      <div className="max-w-5xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="space-y-8 text-center sm:text-left">
          
          <div className="inline-block scroll-reveal">
            <span className="text-[11px] uppercase tracking-[0.25em] font-medium text-[#8E735B]">
              The Philosophy
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-normal font-serif text-[#1A1815] leading-[1.2] tracking-[-0.01em] scroll-reveal scroll-delay-100">
            More than gym management. <br />
            <span className="italic text-[#8E735B]">A calmer way</span> to run your business.
          </h2>

          <p className="text-base sm:text-lg text-[#7D756C] font-light leading-relaxed max-w-2xl scroll-reveal scroll-delay-200">
            GYMCORE brings your gym&apos;s daily rhythm together in one intuitive space.
            Spend less time juggling registers and spreadsheets, and more time creating an exceptional fitness community.
          </p>

          <div className="pt-8 grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-12 border-t border-[#E8E2D9]">
            <div className="space-y-2 scroll-reveal scroll-delay-300">
              <span className="font-serif text-2xl text-[#1A1815]">01</span>
              <h3 className="text-sm font-semibold tracking-wide uppercase text-[#1A1815]">
                Clarity over Chaos
              </h3>
              <p className="text-xs sm:text-sm text-[#7D756C] leading-relaxed font-light">
                Every member, payment, and attendance log visible from a single unified workspace.
              </p>
            </div>

            <div className="space-y-2 scroll-reveal scroll-delay-400">
              <span className="font-serif text-2xl text-[#1A1815]">02</span>
              <h3 className="text-sm font-semibold tracking-wide uppercase text-[#1A1815]">
                Effortless Operations
              </h3>
              <p className="text-xs sm:text-sm text-[#7D756C] leading-relaxed font-light">
                Sub-second QR check-ins, automated renewal reminders, and instant digital receipts.
              </p>
            </div>

            <div className="space-y-2 scroll-reveal scroll-delay-500">
              <span className="font-serif text-2xl text-[#1A1815]">03</span>
              <h3 className="text-sm font-semibold tracking-wide uppercase text-[#1A1815]">
                Financial Integrity
              </h3>
              <p className="text-xs sm:text-sm text-[#7D756C] leading-relaxed font-light">
                Track full fees, partial dues, and revenue trends with zero reconciliation headaches.
              </p>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
