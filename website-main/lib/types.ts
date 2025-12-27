// lib/types.ts

export interface Product {
  id: string;
  title: string;
  slug?: string;
  sku: string;
  description?: string;
  short_description?: string;
  image: string;
  video_url?: string;
  video_public_id?: string;
  gallery?: string[];
  original_price: number;
  discount?: number;
  price?: number;
  stock?: number;
  category_id?: string;
  category?: Category;
  brand_id?: string;
  brand?: Brand;
  featured?: boolean;
  status?: 'active' | 'inactive';
  created_at?: string;
  updated_at?: string;
}

export interface Category {
  id: string;
  parent: string;
  children?: string[];
  slug?: string;
  image?: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Brand {
  id: string;
  name: string;
  slug?: string;
  logo?: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Coupon {
  id: string;
  coupon_code: string;
  coupon_name: string;
  coupon_type: 'percentage' | 'fixed';
  amount: number;
  minimum_amount?: number;
  expire_date: string;
  terms?: string;
  active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug?: string;
  excerpt?: string;
  content: string;
  image?: string;
  author?: string;
  published_at?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ContactForm {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

export interface ApiPaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from?: number;
  to?: number;
}


export interface ContactInfo {
  id: number;
  head_quarter: string;
  factory: string;
  emails: string;
  phones: string;
  business_hours: string;
  address_coordinate: string;
  insta: string;
  fb: string;
  youtube: string;
  linkedin: string;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export function parseCoordinates(coordString: string): Coordinates | null {
  if (!coordString) return null;
  const parts = coordString.split(',').map(s => s.trim());
  if (parts.length !== 2) return null;
  const lat = parseFloat(parts[0]);
  const lng = parseFloat(parts[1]);
  if (isNaN(lat) || isNaN(lng)) return null;
  return { lat, lng };
}

export function parseEmails(emailString: string): string[] {
  if (!emailString) return [];
  return emailString.split(',').map(e => e.trim()).filter(Boolean);
}

export function parsePhones(phoneString: string): string[] {
  if (!phoneString) return [];
  return phoneString.split(',').map(p => p.trim()).filter(Boolean);
}
