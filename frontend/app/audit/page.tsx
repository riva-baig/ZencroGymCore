"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AuditPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard");
  }, [router]);

  return (
    <div className="flex h-screen items-center justify-center text-sm text-muted-foreground">
      Redirecting to dashboard...
    </div>
  );
}
