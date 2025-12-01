"use client";

import { useState, useEffect } from 'react';
import api from '@/lib/api';

export interface Category {
  id: number;
  name: string;
  description: string;
  picture: string;
  created_at: string;
  updated_at: string;
}

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCategories() {
      try {
        setLoading(true);
        const response = await api.getCategories();
        
        if (response.error) {
          setError(response.error);
          setCategories([]);
        } else {
          // Backend returns {categories: [...]} wrapped in response.data
          const data = response.data;
          const categoriesArray = Array.isArray(data) ? data : (data?.categories || []);
          setCategories(categoriesArray);
          setError(null);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch categories');
        setCategories([]);
      } finally {
        setLoading(false);
      }
    }

    fetchCategories();
  }, []);  return { categories, loading, error };
}
