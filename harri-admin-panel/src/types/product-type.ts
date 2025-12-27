

export interface IProduct {
  _id: string;
  sku: string;
  title: string;
  parent: string;
  children: string;
  tags: string[];
  image: string;
  originalPrice: number;
  price: number;
  discount?: number;
  relatedImages: string[];
  description: string;
  orderQuantity:number;
  brand: {
    name:string;
    id:string;
  };
  category: {
    name:string;
    id:string;
  };
  unit: string;
  quantity: number;
  colors: string[];
  type?: string;
  itemInfo?: string;
  status: string;
  // Allow dynamic fields without type errors when backend adds properties
  [key: string]: any;
}

export interface ProductResponse {
  success: boolean;
  data: IProduct[];
  diagnostic?: {
    duration_ms?: number;
    product_count?: number;
    anomaly_count?: number;
    [key: string]: any;
  };
}

// IAddProduct
export interface IAddProduct {
  sku: string;
  title: string;
  parent: string;
  children: string;
  tags: string[];
  image: string;
  originalPrice: number;
  price: number;
  discount?: number;
  relatedImages: string[];
  description: string;
  brand: {
    name:string;
    id:string;
  };
  category: {
    name:string;
    id:string;
  };
  unit: string;
  quantity: number;
  colors: string[];
  type?: string;
  itemInfo?: string;
  status?: string;
  // Index signature for flexibility with evolving schema
  [key: string]: any;
}
