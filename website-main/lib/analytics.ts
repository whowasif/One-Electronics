'use client';

import { API_BASE_URL } from './api';

export type AnalyticsEventPayload = {
  event_type: string;
  path?: string;
  title?: string;
  referrer?: string | null;
  product_id?: string | number | null;
  product_sku?: string | null;
  product_title?: string | null;
  price?: number | null;
  currency?: string | null;
  duration_ms?: number | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_content?: string | null;
  utm_term?: string | null;
  session_id?: string | null;
};

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const FB_PIXEL_ID = process.env.NEXT_PUBLIC_FB_PIXEL_ID;
const SESSION_KEY = 'harri_analytics_sid';

const isBrowser = typeof window !== 'undefined';

const getSessionId = (): string | null => {
  if (!isBrowser) return null;
  try {
    const existing = window.localStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const next = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
    window.localStorage.setItem(SESSION_KEY, next);
    return next;
  } catch {
    return null;
  }
};

const emitToGa = (eventType: string, payload: AnalyticsEventPayload) => {
  if (!isBrowser || !GA_ID) return;
  const gtag = (window as any).gtag as ((...args: any[]) => void) | undefined;
  if (!gtag) return;

  const params: Record<string, any> = {
    page_path: payload.path,
    page_title: payload.title,
    referrer: payload.referrer,
    value: payload.price,
    currency: payload.currency ?? 'USD',
    item_id: payload.product_id,
    item_name: payload.product_title,
    item_sku: payload.product_sku,
  };

  Object.keys(params).forEach((key) => {
    if (params[key] === undefined || params[key] === null || params[key] === '') {
      delete params[key];
    }
  });

  gtag('event', eventType, params);
};

const emitToPixel = (eventType: string, payload: AnalyticsEventPayload) => {
  if (!isBrowser || !FB_PIXEL_ID) return;
  const fbq = (window as any).fbq as ((...args: any[]) => void) | undefined;
  if (!fbq) return;

  const params: Record<string, any> = {
    content_ids: payload.product_id ? [payload.product_id] : undefined,
    content_name: payload.product_title,
    content_type: payload.product_id ? 'product' : undefined,
    value: payload.price,
    currency: payload.currency ?? 'USD',
    content_category: payload.referrer,
  };

  Object.keys(params).forEach((key) => {
    if (params[key] === undefined || params[key] === null || params[key] === '') {
      delete params[key];
    }
  });

  if (eventType === 'page_view') {
    fbq('track', 'PageView', params);
  } else if (eventType === 'add_to_cart') {
    fbq('track', 'AddToCart', params);
  } else if (eventType === 'purchase') {
    fbq('track', 'Purchase', params);
  } else if (eventType === 'view_item') {
    fbq('track', 'ViewContent', params);
  } else {
    fbq('trackCustom', eventType, params);
  }
};

export const extractUtmParams = (search?: URLSearchParams | string | null) => {
  const params: Partial<AnalyticsEventPayload> = {};
  if (!search) return params;
  const sp = typeof search === 'string' ? new URLSearchParams(search) : search;
  const map: Array<keyof AnalyticsEventPayload> = [
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_content',
    'utm_term',
  ];
  map.forEach((key) => {
    const val = sp.get(key) || null;
    if (val) params[key] = val;
  });
  return params;
};

export async function trackAnalyticsEvent(
  eventType: AnalyticsEventPayload['event_type'],
  payload: Partial<AnalyticsEventPayload> = {}
) {
  if (!isBrowser) return;

  const sessionId = getSessionId();
  const path = payload.path || `${window.location.pathname}${window.location.search}`;
  const enriched: AnalyticsEventPayload = {
    event_type: eventType,
    path,
    title: payload.title ?? (typeof document !== 'undefined' ? document.title : undefined),
    referrer: payload.referrer ?? (typeof document !== 'undefined' ? document.referrer : null),
    product_id: payload.product_id ?? null,
    product_sku: payload.product_sku ?? null,
    product_title: payload.product_title ?? null,
    price: payload.price ?? null,
    currency: payload.currency ?? 'USD',
    duration_ms: payload.duration_ms ?? null,
    utm_source: payload.utm_source ?? null,
    utm_medium: payload.utm_medium ?? null,
    utm_campaign: payload.utm_campaign ?? null,
    utm_content: payload.utm_content ?? null,
    utm_term: payload.utm_term ?? null,
    session_id: payload.session_id ?? sessionId,
  };

  emitToGa(eventType, enriched);
  emitToPixel(eventType, enriched);

  try {
    await fetch(`${API_BASE_URL}/analytics/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(enriched),
    });
  } catch (error) {
    console.warn('[analytics] failed to log event', error);
  }
}
