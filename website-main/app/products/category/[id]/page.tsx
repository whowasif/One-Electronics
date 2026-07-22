import 'server-only';
import CategoryClient from './CategoryClient';

export const dynamicParams = false;
export const dynamic = 'force-static';

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.oneelectronics.com.bd/api').replace(/\/+$/, '');

type CategoryListItem = { id?: string | number; _id?: string | number; slug?: string };

const toId = (item: CategoryListItem): string | null => {
  const raw = item.id ?? item._id ?? item.slug;
  if (raw === undefined || raw === null) return null;
  const id = String(raw).trim();
  return id.length ? id : null;
};

export const generateStaticParams = async () => {
  const fallbackIds = Array.from({ length: 500 }, (_, i) => String(i + 1));

  try {
    const res = await fetch(`${API_BASE}/category/show`, { cache: 'no-store' });
    if (!res.ok) {
      return fallbackIds.map((id) => ({ id }));
    }
    const data = (await res.json()) as any;
    const list: unknown = data?.data?.categories ?? data?.categories ?? data?.data ?? data;
    const items: CategoryListItem[] = Array.isArray(list) ? list : [];
    const fetchedIds = items
      .map((c) => toId(c))
      .filter((x): x is string => typeof x === 'string');

    const merged = Array.from(new Set([...fallbackIds, ...fetchedIds]));
    return merged.map((id) => ({ id }));
  } catch {
    return fallbackIds.map((id) => ({ id }));
  }
};

export default function Page({ params }: { params: { id: string } }) {
  return <CategoryClient params={Promise.resolve(params)} />;
}
