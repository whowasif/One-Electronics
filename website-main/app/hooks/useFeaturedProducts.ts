"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";

export interface ProductSummary {
  id: number;
  name: string;
  slug?: string;
  price?: number;
  image_url?: string;
}

export function useFeaturedProducts() {
  const [items, setItems] = useState<ProductSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function fetchProducts() {
      try {
        setLoading(true);
        const res = await api.getFeaturedProducts();
        if (res.error) {
          // Graceful: do not surface error; keep UI with empty list
          if (!cancelled) {
            setError(null);
            setItems([]);
          }
        } else {
          const data = (res.data?.data || res.data) as ProductSummary[] | undefined;
          if (!cancelled) setItems(Array.isArray(data) ? data : []);
        }
      } catch (e) {
        if (!cancelled) {
          // Suppress network errors; allow page to render
          setError(null);
          setItems([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchProducts();
    return () => { cancelled = true; };
  }, []);

  return { items, loading, error };
}
