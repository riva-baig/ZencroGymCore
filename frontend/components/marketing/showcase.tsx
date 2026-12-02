"use client";

import {
  Users,
  CreditCard,
  CalendarCheck,
  Search,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";

export function MarketingShowcase() {
  return (
    <section id="showcase" className="relative py-28 sm:py-36 bg-[#FAF8F5] text-[#1A1815] border-t border-[#E8E2D9]">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 lg:px-12">

        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16 scroll-reveal">
          <span className="text-[11px] uppercase tracking-[0.25em] font-medium text-[#8E735B]">
            The Workspace
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-normal font-serif text-[#1A1815] leading-tight">
            An interface that speaks <br />
            <span className="italic text-[#8E735B]">of quiet precision.</span>
          </h2>
          <p className="text-sm text-[#7D756C] font-light leading-relaxed">
            Thoughtfully organized for owners, managers, and reception desks.
            No clutter, no friction.
          </p>
        </div>

        {/* Refined Showcase Frame — Soft, Aesthetic, High-End */}
        <div className="relative rounded-2xl sm:rounded-3xl border border-[#E8E2D9] bg-white p-3 sm:p-6 shadow-[0_20px_60px_-15px_rgba(26,24,21,0.06)] scroll-reveal scroll-delay-200">

          {/* Subtle Frame Header */}
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#F4EFE6] px-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#EAE5DC]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#EAE5DC]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#EAE5DC]" />
              <span className="ml-3 text-[11px] font-mono text-[#A39B91]">gymcore.app/console</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-[#7D756C]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>Live Console</span>
            </div>
          </div>

          {/* Inner Simulated Application */}
          <div className="rounded-xl border border-[#F4EFE6] bg-[#FAF8F5] p-4 sm:p-8 space-y-6">

            {/* Topbar Simulation */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E8E2D9]">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] font-medium text-[#8E735B]">
                  Morning Shift Overview
                </p>
                <h3 className="text-xl sm:text-2xl font-serif text-[#1A1815]">
                  Olympus Wellness & Athletics
                </h3>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E8E2D9] text-xs text-[#7D756C]">
                  <Search size={13} className="text-[#A39B91]" />
                  <span>Search members...</span>
                </div>
                <div className="h-8 w-8 rounded-full bg-[#8E735B] text-white text-xs font-serif flex items-center justify-center font-medium">
                  OW
                </div>
              </div>
            </div>

            {/* Metrics Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="p-4 sm:p-5 rounded-xl bg-white border border-[#E8E2D9] space-y-1">
                <div className="flex items-center justify-between text-[#8E735B]">
                  <span className="text-[11px] uppercase tracking-wider text-[#7D756C]">Active Members</span>
                  <Users size={14} className="stroke-[1.5]" />
                </div>
                <p className="text-xl sm:text-2xl font-serif text-[#1A1815]">1,280</p>
                <p className="text-[10px] text-emerald-600 font-medium">92% retention rate</p>
              </div>

              <div className="p-4 sm:p-5 rounded-xl bg-white border border-[#E8E2D9] space-y-1">
                <div className="flex items-center justify-between text-[#8E735B]">
                  <span className="text-[11px] uppercase tracking-wider text-[#7D756C]">Floor Capacity</span>
                  <CalendarCheck size={14} className="stroke-[1.5]" />
                </div>
                <p className="text-xl sm:text-2xl font-serif text-[#1A1815]">42 Present</p>
                <p className="text-[10px] text-[#7D756C]">Peak time 6:00 - 8:30 PM</p>
              </div>

              <div className="p-4 sm:p-5 rounded-xl bg-white border border-[#E8E2D9] space-y-1">
                <div className="flex items-center justify-between text-[#8E735B]">
                  <span className="text-[11px] uppercase tracking-wider text-[#7D756C]">Today&apos;s Receipts</span>
                  <CreditCard size={14} className="stroke-[1.5]" />
                </div>
                <p className="text-xl sm:text-2xl font-serif text-[#1A1815]">₹42,500</p>
                <p className="text-[10px] text-emerald-600 font-medium">14 Transactions verified</p>
              </div>

              <div className="p-4 sm:p-5 rounded-xl bg-white border border-[#E8E2D9] space-y-1">
                <div className="flex items-center justify-between text-[#8E735B]">
                  <span className="text-[11px] uppercase tracking-wider text-[#7D756C]">Outstanding Dues</span>
                  <TrendingUp size={14} className="stroke-[1.5]" />
                </div>
                <p className="text-xl sm:text-2xl font-serif text-[#1A1815]">₹18,400</p>
                <p className="text-[10px] text-[#8E735B]">Automated follow-up sent</p>
              </div>
            </div>

            {/* Split Record List */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Recent Check-Ins */}
              <div className="p-4 sm:p-5 rounded-xl bg-white border border-[#E8E2D9] space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#F4EFE6]">
                  <span className="text-xs font-semibold text-[#1A1815]">Live Check-in Stream</span>
                  <span className="text-[10px] text-[#A39B91]">Live Check-In</span>
                </div>
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 size={13} className="text-emerald-600" />
                      <span className="text-[#1A1815] font-medium">Aarav Singhania</span>
                      <span className="text-[10px] text-[#7D756C]">VIP Annual</span>
                    </div>
                    <span className="text-[10px] text-[#A39B91]">09:42 AM</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 size={13} className="text-emerald-600" />
                      <span className="text-[#1A1815] font-medium">Meera Deshmukh</span>
                      <span className="text-[10px] text-[#7D756C]">CrossFit Gold</span>
                    </div>
                    <span className="text-[10px] text-[#A39B91]">09:38 AM</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 size={13} className="text-emerald-600" />
                      <span className="text-[#1A1815] font-medium">Kunal Verma</span>
                      <span className="text-[10px] text-[#7D756C]">Quarterly Pass</span>
                    </div>
                    <span className="text-[10px] text-[#A39B91]">09:25 AM</span>
                  </div>
                </div>
              </div>

              {/* Membership Health */}
              <div className="p-4 sm:p-5 rounded-xl bg-white border border-[#E8E2D9] space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#F4EFE6]">
                  <span className="text-xs font-semibold text-[#1A1815]">Expiring Memberships</span>
                  <span className="text-[10px] text-[#8E735B]">Next 7 Days</span>
                </div>
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#1A1815] font-medium">Pooja Nair</span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#FAF8F5] border border-[#E8E2D9] text-[#8E735B]">
                      Expires in 3 days
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#1A1815] font-medium">Rohan Kulkarni</span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#FAF8F5] border border-[#E8E2D9] text-[#8E735B]">
                      Expires in 5 days
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#1A1815] font-medium">Ananya Roy</span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#FAF8F5] border border-[#E8E2D9] text-[#8E735B]">
                      Expires in 6 days
                    </span>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
