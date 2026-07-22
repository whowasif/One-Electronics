"use client";

import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

export default function SuperAdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    try {
      const raw = Cookies.get("admin");
      if (!raw) {
        router.replace("/login");
        return;
      }
      const parsed = JSON.parse(raw);
      const role = parsed?.user?.role;
      if (!parsed?.accessToken) {
        router.replace("/login");
        return;
      }
      if (role !== "superadmin") {
        router.replace("/dashboard");
        return;
      }
      setAllowed(true);
    } catch (e) {
      router.replace("/login");
    }
  }, [router]);

  if (!allowed) return null;
  return <>{children}</>;
}
