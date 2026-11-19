"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RegisterRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/login?mode=register");
  }, [router]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#1A1815] border-t-transparent" />
        <span className="text-xs uppercase tracking-widest text-[#7D756C]">
          Loading Gymcore Registration...
        </span>
      </div>
    </div>
  );
}

