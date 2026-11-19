import type { Metadata } from "next";
import { MarketingNavbar } from "@/components/marketing/navbar";
import { MarketingHero } from "@/components/marketing/hero";
import { MarketingIntro } from "@/components/marketing/intro";
import { MarketingFeatures } from "@/components/marketing/features";
import { MarketingWhyGymcore } from "@/components/marketing/why-gymcore";
import { MarketingShowcase } from "@/components/marketing/showcase";
import { MarketingCTA } from "@/components/marketing/cta";
import { MarketingFooter } from "@/components/marketing/footer";
import { ScrollObserver } from "@/components/marketing/scroll-observer";

export const metadata: Metadata = {
  title: "ZENCRO DIGITAL | GYMCORE — Gym Management Software",
  description:
    "Make room for better. Everything your gym needs to run smoothly, grow confidently and keep members moving.",
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1A1815] flex flex-col selection:bg-[#EAE5DC] selection:text-[#1A1815]">
      {/* Scroll-triggered reveal animations */}
      <ScrollObserver />

      {/* Minimal Navigation */}
      <MarketingNavbar />

      <main className="flex-1">
        {/* Full-width opening cinematic hero */}
        <MarketingHero />

        {/* Minimal Introduction */}
        <MarketingIntro />

        {/* Core Capabilities */}
        <MarketingFeatures />

        {/* Workspace Experience Showcase */}
        <MarketingShowcase />

        {/* Why Gymcore Benefits */}
        <MarketingWhyGymcore />

        {/* Understated Call to Action */}
        <MarketingCTA />
      </main>

      {/* Elegant Footer */}
      <MarketingFooter />
    </div>
  );
}
