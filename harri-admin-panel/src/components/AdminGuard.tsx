"use client";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

interface Props { children: React.ReactNode }

export default function AdminGuard({ children }: Props) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    try {
      const raw = Cookies.get("admin");
      if (!raw) { router.replace("/login"); return; }
      const parsed = JSON.parse(raw);
      if (!parsed?.accessToken) { router.replace("/login"); return; }
      setAllowed(true);
    } catch {
      router.replace("/login");
    }
  }, [router]);
  if (!allowed) return null;
  return <>{children}</>;
}
