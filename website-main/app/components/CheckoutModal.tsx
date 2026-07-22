"use client";

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector } from 'react-redux';
import { RootState } from '@/lib/redux/store';
import Image from 'next/image';

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
}

export default function CheckoutModal({ open, onClose }: CheckoutModalProps) {
  const cartItems = useSelector((state: RootState) => state.cart.cart_products);
  const [formData, setFormData] = useState({
    // Shipping Info
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'Bangladesh',
    
    // Payment Info (simplified for demo)
    paymentMethod: 'cash_on_delivery',
    
    // Additional
    notes: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [successInfo, setSuccessInfo] = useState<{ orderNumber: string; total: number } | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email format';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.city.trim()) newErrors.city = 'City is required';
    if (!formData.zipCode.trim()) newErrors.zipCode = 'ZIP code is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;
    
    setSubmitting(true);
    
    try {
      const orderData = {
        customer: formData,
        items: cartItems.map(item => ({
          id: item.id,
          title: item.title,
          price: item.price,
          orderQuantity: item.orderQuantity,
        })),
        subtotal,
        shipping,
        tax,
        total,
      };
      
      console.log('[CheckoutModal] Submitting order:', orderData);
      
      // Use production API endpoint from environment, never hardcoded localhost
      const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.oneelectronics.com.bd/api').replace(/\/+$/, '');
      
      const response = await fetch(`${apiBase}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(orderData),
      });
      
      const result = await response.json();
      console.log('[CheckoutModal] Order response:', result);
      
       if (response.ok && result.success) {
         const order = result.order;
         const orderNumber = order.orderNumber ?? order.id;
         setSuccessInfo({ orderNumber: String(orderNumber), total: Number(order.total ?? total) });
         setSubmitting(false);
      } else {
        const errorMsg = result.message || 'Unknown error';
        const errors = result.errors ? '\n' + JSON.stringify(result.errors, null, 2) : '';
        alert('Failed to place order: ' + errorMsg + errors);
        setSubmitting(false);
      }
    } catch (error) {
      console.error('[CheckoutModal] Order submission error:', error);
      alert('Failed to place order. Please try again.');
      setSubmitting(false);
    }
  };

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.orderQuantity), 0);
  const shipping = subtotal > 200 ? 0 : 15;
  const tax = subtotal * 0.05; // 5% tax
  const total = subtotal + shipping + tax;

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
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100]"
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: "tween", duration: 0.2 }}
            className="fixed inset-0 z-[110] flex items-start justify-center p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] overflow-y-auto"
          >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl my-0 max-h-[100svh] overflow-hidden flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-neutral-200">
                <h2 className="text-2xl font-semibold">Checkout</h2>
                <button 
                  onClick={onClose}
                  className="h-8 w-8 rounded-full hover:bg-neutral-100 grid place-items-center"
                  aria-label="Close"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="p-6 grid md:grid-cols-2 gap-8 max-h-[calc(100svh-12rem)] overflow-y-auto">
                  {/* Left: Form */}
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold">Shipping Information</h3>
                    
                    <div>
                      <label className="block text-sm font-medium mb-1">Full Name *</label>
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ffde59] ${errors.fullName ? 'border-red-500' : 'border-neutral-300'}`}
                      />
                      {errors.fullName && <p className="text-xs text-red-500 mt-1">{errors.fullName}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">Email *</label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ffde59] ${errors.email ? 'border-red-500' : 'border-neutral-300'}`}
                        />
                        {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Phone *</label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ffde59] ${errors.phone ? 'border-red-500' : 'border-neutral-300'}`}
                        />
                        {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">Address *</label>
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ffde59] ${errors.address ? 'border-red-500' : 'border-neutral-300'}`}
                      />
                      {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">City *</label>
                        <input
                          type="text"
                          name="city"
                          value={formData.city}
                          onChange={handleChange}
                          className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ffde59] ${errors.city ? 'border-red-500' : 'border-neutral-300'}`}
                        />
                        {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">ZIP Code *</label>
                        <input
                          type="text"
                          name="zipCode"
                          value={formData.zipCode}
                          onChange={handleChange}
                          className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ffde59] ${errors.zipCode ? 'border-red-500' : 'border-neutral-300'}`}
                        />
                        {errors.zipCode && <p className="text-xs text-red-500 mt-1">{errors.zipCode}</p>}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">Country</label>
                      <select
                        name="country"
                        value={formData.country}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ffde59]"
                      >
                        <option value="Bangladesh">Bangladesh</option>
                        <option value="India">India</option>
                        <option value="Pakistan">Pakistan</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">Payment Method</label>
                      <select
                        name="paymentMethod"
                        value={formData.paymentMethod}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ffde59]"
                      >
                        <option value="cash_on_delivery">Cash on Delivery</option>
                        <option value="bank_transfer">Bank Transfer</option>
                        <option value="bkash">bKash</option>
                        <option value="nagad">Nagad</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">Order Notes (Optional)</label>
                      <textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        rows={3}
                        className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ffde59]"
                        placeholder="Any special instructions for your order?"
                      />
                    </div>
                  </div>

                  {/* Right: Order Summary */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Order Summary</h3>
                    <div className="bg-neutral-50 rounded-xl p-4 space-y-4">
                      {/* Cart Items */}
                      <div className="space-y-3 max-h-64 overflow-y-auto">
                        {cartItems.map((item) => (
                          <div key={item.id} className="flex gap-3">
                            <div className="relative w-16 h-16 bg-white rounded-lg overflow-hidden flex-shrink-0">
                              <Image 
                                src={item.image} 
                                alt={item.title} 
                                fill 
                                className="object-cover"
                                sizes="64px"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-medium truncate">{item.title}</h4>
                              <p className="text-xs text-neutral-600">Qty: {item.orderQuantity}</p>
                              <p className="text-sm font-semibold">৳{(item.price * item.orderQuantity).toFixed(2)}</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="border-t border-neutral-200 pt-4 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-neutral-600">Subtotal</span>
                          <span className="font-medium">৳{subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-neutral-600">Shipping</span>
                          <span className="font-medium">{shipping === 0 ? 'Free' : `৳${shipping.toFixed(2)}`}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-neutral-600">Tax (5%)</span>
                          <span className="font-medium">৳{tax.toFixed(2)}</span>
                        </div>
                        <div className="border-t border-neutral-300 pt-2 flex justify-between text-lg font-bold">
                          <span>Total</span>
                          <span>৳{total.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="border-t border-neutral-200 p-6 flex gap-4">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-6 py-3 border border-neutral-300 rounded-lg hover:bg-neutral-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || cartItems.length === 0}
                    className="flex-1 px-6 py-3 bg-[#ffde59] text-black rounded-lg hover:bg-[#ffc700] transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                  >
                    {submitting ? 'Processing...' : 'Place Order'}
                  </button>
                </div>
              </form>
              {successInfo && (
                <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/40">
                  <div className="bg-white rounded-2xl shadow-xl max-w-md w-full mx-4 p-6 space-y-4 text-center">
                    <h3 className="text-xl font-semibold">Order placed successfully!</h3>
                    <p className="text-sm text-neutral-700">
                      Your order number is
                      <span className="font-mono font-semibold ml-1">{successInfo.orderNumber}</span>.
                    </p>
                    <p className="text-sm text-neutral-700">
                      Total paid:
                      <span className="font-semibold ml-1">৳{successInfo.total.toFixed(2)}</span>
                    </p>
                    <p className="text-xs text-neutral-500">
                      Please save this number to track your order later on the &quot;Your Orders&quot; page.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSuccessInfo(null);
                        onClose();
                      }}
                      className="mt-2 inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-black text-[#ffde59] text-sm font-semibold hover:bg-neutral-900 transition-colors"
                    >
                      Got it
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
