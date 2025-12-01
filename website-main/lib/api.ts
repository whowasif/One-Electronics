// lib/api.ts
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          ...options.headers,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          error: data.message || 'An error occurred',
          data: undefined,
        };
      }

      return { data } as ApiResponse<T>;
    } catch (error) {
      console.error('API Error:', error);
      return {
        error: error instanceof Error ? error.message : 'Network error',
        data: undefined,
      };
    }
  }

  // Products
  async getProducts(params?: {
    page?: number;
    limit?: number;
    category?: string;
    brand?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: string;
  }) {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          // normalize category param name to backend expectation
          if (key === 'category') {
            queryParams.append('category_id', String(value));
          } else {
            queryParams.append(key, String(value));
          }
        }
      });
    }
    // Backend exposes paginated listing at /products/show
    return this.request(`/products/show?${queryParams.toString()}`);
  }

  async getProduct(id: string) {
    return this.request(`/products/${id}`);
  }

  async getFeaturedProducts() {
    return this.request('/products/featured');
  }

  // Categories
  async getCategories() {
    return this.request('/category/show');
  }

  async getCategory(id: string) {
    return this.request(`/categories/${id}`);
  }

  // Brands
  async getBrands() {
    return this.request('/brands');
  }

  // Coupons
  async getCoupons() {
    return this.request('/coupons');
  }

  async getActiveCoupons() {
    return this.request('/coupons/active');
  }

  // Contact
  async getContactInfo() {
    return this.request('/contact');
  }
  async submitContact(data: {
    name: string;
    email: string;
    subject?: string;
    message: string;
  }) {
    return this.request('/contact', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Newsletter
  async subscribeNewsletter(email: string) {
    return this.request('/newsletter/subscribe', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  // Blog/News
  async getBlogPosts(params?: { page?: number; limit?: number; type?: string }) {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, String(value));
        }
      });
    }
    return this.request(`/blog?${queryParams.toString()}`);
  }

  async getBlogPost(id: string) {
    return this.request(`/blogs/${id}`);
  }
  
  async getBlogTypes() {
    return this.request('/blogs/types');
  }
  
  async getFeaturedBlogs() {
    return this.request('/blogs/featured');
  }

  // Media/News
  async getMediaPosts(params?: { page?: number; limit?: number; type?: string }) {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, String(value));
        }
      });
    }
    return this.request(`/media?${queryParams.toString()}`);
  }

  async getMediaPost(id: string) {
    return this.request(`/media/${id}`);
  }
  
  async getMediaTypes() {
    return this.request('/media/types');
  }
  
  async getFeaturedMedia() {
    return this.request('/media/featured');
  }

  // Careers
  async getCareers() {
    return this.request('/careers');
  }

  async submitApplication(payload: {
    name: string;
    email: string;
    phone: string;
    cv: string; // Cloudinary URL
    application_post_id: number;
    position: string;
  }) {
    return this.request('/applications', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async submitApplicationMultipart(formData: FormData) {
    try {
      console.log('=== API submitApplicationMultipart ===');
      console.log('Base URL:', this.baseUrl);
      console.log('Endpoint:', `${this.baseUrl}/applications`);
      
      const response = await fetch(`${this.baseUrl}/applications`, {
        method: 'POST',
        body: formData,
      });
      
      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));
      
      const data = await response.json();
      console.log('Response data:', data);
      
      if (!response.ok) {
        // Laravel validation returns { errors: { field: [messages] } }
        const errMsg = (data?.message)
          || (data?.errors ? Object.values(data.errors).flat().join('\n') : null)
          || 'Failed to submit application';
        console.error('API error:', errMsg);
        console.error('Full error data:', data);
        return { error: errMsg };
      }
      return { data };
    } catch (error) {
      console.error('=== API Exception ===');
      console.error('Error:', error);
      return { error: error instanceof Error ? error.message : 'Network error' };
    }
  }

  // Orders
  async createOrder(payload: any) {
    // payload shape matches Laravel /api/orders expectations
    return this.request('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async lookupOrderByNumber(orderNumber: string) {
    const params = new URLSearchParams({ orderNumber });
    return this.request(`/orders/lookup?${params.toString()}`);
  }
}

export const api = new ApiClient(API_URL);
export default api;
