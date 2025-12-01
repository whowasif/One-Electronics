"use client";
import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/lib/redux/store';
import { 
  increment_quantity, 
  decrement_quantity, 
  update_quantity, 
  remove_product 
} from '@/lib/redux/features/cartSlice';

interface CartSidebarProps {
  open: boolean;
  onClose: () => void;
  onCheckout?: () => void;
}

export default function CartSidebar({ open, onClose, onCheckout }: CartSidebarProps) {
  const dispatch = useDispatch();
  const cartItems = useSelector((state: RootState) => state.cart.cart_products);
  
  useEffect(() => {
    console.log('[CartSidebar] Cart items updated:', cartItems);
    console.log('[CartSidebar] Number of items:', cartItems.length);
  }, [cartItems]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleIncrement = (id: number) => {
    dispatch(increment_quantity(id));
  };

  const handleDecrement = (id: number) => {
    dispatch(decrement_quantity(id));
  };

  const handleQuantityChange = (id: number, value: string) => {
    const num = parseInt(value) || 1;
    dispatch(update_quantity({ id, quantity: Math.max(1, num) }));
  };

  const handleRemove = (id: number) => {
    dispatch(remove_product(id));
  };

  const handleCheckout = () => {
    if (onCheckout) {
      onCheckout();
    }
    onClose();
  };

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.orderQuantity), 0);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[80]"
          />
          
          {/* Sidebar */}
          <motion.aside
            initial={{ x: 400 }}
            animate={{ x: 0 }}
            exit={{ x: 400 }}
            transition={{ type: "tween", duration: 0.3 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-[90] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-neutral-200">
              <h2 className="text-xl font-semibold">Shopping Cart</h2>
              <button 
                onClick={onClose}
                className="h-8 w-8 rounded-full hover:bg-neutral-100 grid place-items-center"
                aria-label="Close cart"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-6">
              {cartItems.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-neutral-500">Your cart is empty</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex gap-4 p-3 rounded-xl border border-yellow-200 bg-[#ffde59]/30">
                      <div className="relative w-20 h-20 bg-neutral-100 rounded-lg overflow-hidden flex-shrink-0">
                        <Image 
                          src={item.image} 
                          alt={item.title} 
                          fill 
                          className="object-cover"
                          sizes="80px"
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-sm text-neutral-900">{item.title}</h3>
                              <p className="text-sm text-neutral-800 mt-1">৳{item.price.toFixed(2)}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <button 
                            onClick={() => handleDecrement(item.id)}
                            className="h-6 w-6 rounded border border-neutral-300 hover:bg-neutral-100 flex items-center justify-center"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <input
                            type="number"
                            min="1"
                            value={item.orderQuantity}
                            onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                            className="text-sm w-12 text-center border border-neutral-300 rounded px-1 py-0.5 focus:outline-none focus:border-[#ffde59]"
                          />
                          <button 
                            onClick={() => handleIncrement(item.id)}
                            className="h-6 w-6 rounded border border-neutral-300 hover:bg-neutral-100 flex items-center justify-center"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleRemove(item.id)}
                        className="text-neutral-400 hover:text-red-500 transition-colors"
                        aria-label="Remove item"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14z" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {cartItems.length > 0 && (
              <div className="border-t border-neutral-200 p-6 space-y-4">
                <div className="flex justify-between text-lg font-semibold">
                  <span>Subtotal</span>
                  <span>৳{subtotal.toFixed(2)}</span>
                </div>
                <button 
                  onClick={handleCheckout}
                  className="w-full bg-black text-white py-3 rounded-lg hover:opacity-90 transition-opacity"
                >
                  Checkout
                </button>
                <button 
                  onClick={onClose}
                  className="w-full border border-neutral-300 py-3 rounded-lg hover:bg-neutral-50 transition-colors"
                >
                  Continue Shopping
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
