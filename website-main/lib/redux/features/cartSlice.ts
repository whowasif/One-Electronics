import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CartProduct {
  id: number;
  title: string;
  price: number;
  image: string;
  orderQuantity: number;
  sku?: string;
  category?: string;
}

interface CartState {
  cart_products: CartProduct[];
}

// Helper to safely get initial cart from localStorage
const getInitialCart = (): CartProduct[] => {
  if (typeof window === 'undefined') return [];
  
  try {
    const storedCart = localStorage.getItem('cart_products');
    return storedCart ? JSON.parse(storedCart) : [];
  } catch (e) {
    console.error('Failed to parse cart from localStorage', e);
    return [];
  }
};

const initialState: CartState = {
  cart_products: getInitialCart(),
};

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    add_cart_product: (state, { payload }: PayloadAction<Omit<CartProduct, 'orderQuantity'>>) => {
      console.log('[CART] add_cart_product called with payload:', payload);
      console.log('[CART] Current cart state:', state.cart_products);
      
      const existingItem = state.cart_products.find((i) => i.id === payload.id);
      
      if (!existingItem) {
        const newItem: CartProduct = {
          ...payload,
          orderQuantity: 1,
        };
        console.log('[CART] Adding new item:', newItem);
        state.cart_products.push(newItem);
      } else {
        console.log('[CART] Incrementing existing item:', existingItem.id);
        existingItem.orderQuantity += 1;
      }
      
      console.log('[CART] Updated cart state:', state.cart_products);
      
      // Persist to localStorage
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('cart_products', JSON.stringify(state.cart_products));
          console.log('[CART] Saved to localStorage');
        } catch (e) {
          console.error('[CART] Failed to save to localStorage:', e);
        }
      }
    },
    
    update_quantity: (state, { payload }: PayloadAction<{ id: number; quantity: number }>) => {
      const item = state.cart_products.find((i) => i.id === payload.id);
      if (item && payload.quantity > 0) {
        item.orderQuantity = payload.quantity;
        
        if (typeof window !== 'undefined') {
          localStorage.setItem('cart_products', JSON.stringify(state.cart_products));
        }
      }
    },
    
    increment_quantity: (state, { payload }: PayloadAction<number>) => {
      const item = state.cart_products.find((i) => i.id === payload);
      if (item) {
        item.orderQuantity += 1;
        
        if (typeof window !== 'undefined') {
          localStorage.setItem('cart_products', JSON.stringify(state.cart_products));
        }
      }
    },
    
    decrement_quantity: (state, { payload }: PayloadAction<number>) => {
      const item = state.cart_products.find((i) => i.id === payload);
      if (item && item.orderQuantity > 1) {
        item.orderQuantity -= 1;
        
        if (typeof window !== 'undefined') {
          localStorage.setItem('cart_products', JSON.stringify(state.cart_products));
        }
      }
    },
    
    remove_product: (state, { payload }: PayloadAction<number>) => {
      state.cart_products = state.cart_products.filter((item) => item.id !== payload);
      
      if (typeof window !== 'undefined') {
        localStorage.setItem('cart_products', JSON.stringify(state.cart_products));
      }
    },
    
    clear_cart: (state) => {
      state.cart_products = [];
      
      if (typeof window !== 'undefined') {
        localStorage.removeItem('cart_products');
      }
    },
  },
});

export const {
  add_cart_product,
  update_quantity,
  increment_quantity,
  decrement_quantity,
  remove_product,
  clear_cart,
} = cartSlice.actions;

export default cartSlice.reducer;
