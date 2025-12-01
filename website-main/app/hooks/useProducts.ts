// app/hooks/useProducts.ts
'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import type { Product, ApiPaginatedResponse } from '@/lib/types';

interface UseProductsOptions {
  page?: number;
  limit?: number;
  category?: string;
  brand?: string;
  featured?: boolean;
  autoFetch?: boolean;
}

export function useProducts(options: UseProductsOptions = {}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    lastPage: 1,
    perPage: 10,
    total: 0,
  });

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = options.featured
        ? await api.getFeaturedProducts()
        : await api.getProducts({
            page: options.page,
            limit: options.limit,
            category: options.category,
            brand: options.brand,
          });

      if (response.error) {
        setError(response.error);
        setProducts([]);
      } else if (response.data) {
        // Handle paginated response
        if ('data' in response.data) {
          const paginatedData = response.data as ApiPaginatedResponse<Product>;
          setProducts(paginatedData.data);
          setPagination({
            currentPage: paginatedData.current_page,
            lastPage: paginatedData.last_page,
            perPage: paginatedData.per_page,
            total: paginatedData.total,
          });
        } else {
          // Handle array response
          setProducts(response.data.products || response.data);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch products');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (options.autoFetch !== false) {
      fetchProducts();
    }
  }, [options.page, options.limit, options.category, options.brand, options.featured]);

  return {
    products,
    loading,
    error,
    pagination,
    refetch: fetchProducts,
  };
}

export function useProduct(id: string) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchProduct = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await api.getProduct(id);

        if (response.error) {
          setError(response.error);
          setProduct(null);
        } else if (response.data) {
          setProduct(response.data.product || response.data);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch product');
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  return { product, loading, error };
}
