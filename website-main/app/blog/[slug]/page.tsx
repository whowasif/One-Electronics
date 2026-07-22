import BlogReadingClient from './BlogReadingClient';

export const dynamicParams = false;

const resolveApiBase = () => {
  const envBase =
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    null;
  if (!envBase) return null;
  const trimmed = envBase.replace(/\/+$/, '');
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
};

const extractIds = (payload: any): string[] => {
  const candidates = [
    payload?.data,
    payload?.data?.data,
    payload?.data?.posts,
    payload?.posts,
    payload,
  ];
  const list = candidates.find((x) => Array.isArray(x)) as any[] | undefined;
  if (!list) return [];
  return list
    .map((item) => item?.id ?? item?._id)
    .filter((id) => id !== undefined && id !== null)
    .map((id) => String(id));
};

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  const apiBase = resolveApiBase();
  if (!apiBase) return Array.from({ length: 50 }, (_, i) => ({ slug: String(i + 1) }));
  try {
    const res = await fetch(`${apiBase}/blog?limit=1000`, { cache: 'no-store' });
    if (!res.ok) return Array.from({ length: 50 }, (_, i) => ({ slug: String(i + 1) }));
    const json = await res.json();
    const slugs = extractIds(json).map((slug) => ({ slug }));
    return slugs.length ? slugs : Array.from({ length: 50 }, (_, i) => ({ slug: String(i + 1) }));
  } catch {
    return Array.from({ length: 50 }, (_, i) => ({ slug: String(i + 1) }));
  }
}

export default function Page({ params }: { params: { slug: string } }) {
  return <BlogReadingClient params={Promise.resolve(params)} />;
}

