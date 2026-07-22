import 'server-only';
import ProductDetailClient from './ProductDetailClient';

export const dynamicParams = false;
export const dynamic = 'force-static';

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.oneelectronics.com.bd/api').replace(/\/+$/, '');

type ProductListItem = { id?: string | number; _id?: string | number; slug?: string };

const toId = (item: ProductListItem): string | null => {
  const raw = item.id ?? item._id ?? item.slug;
  if (raw === undefined || raw === null) return null;
  const id = String(raw).trim();
  return id.length ? id : null;
};

export const generateStaticParams = async () => {
  const fallbackIds = Array.from({ length: 500 }, (_, i) => String(i + 1));

  try {
    // Storefront ApiClient lists products at /products/show
    const res = await fetch(`${API_BASE}/products/show?limit=2000`, { cache: 'no-store' });
    if (!res.ok) {
      return fallbackIds.map((id) => ({ id }));
    }
    const data = (await res.json()) as any;

    const list: unknown = data?.data?.products ?? data?.products ?? data?.data ?? data;
    const items: ProductListItem[] = Array.isArray(list) ? list : [];

    const fetchedIds = items
      .map((p) => toId(p))
      .filter((x): x is string => typeof x === 'string' && x.length > 0);

    // Merge fetched IDs with fallback range to ensure newly added products
    // have pre-generated routes available
    const merged = Array.from(new Set([...fallbackIds, ...fetchedIds]));
    return merged.map((id) => ({ id }));
  } catch {
    return fallbackIds.map((id) => ({ id }));
  }
};

export default function Page({ params }: { params: { id: string } }) {
  return <ProductDetailClient params={Promise.resolve(params)} />;
};