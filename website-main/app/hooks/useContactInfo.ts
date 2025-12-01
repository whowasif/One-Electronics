"use client";

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { ContactInfo } from '@/lib/types';

export function useContactInfo() {
  const [contactInfo, setContactInfo] = useState<ContactInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchContactInfo() {
      try {
        setLoading(true);
        const response = await api.getContactInfo();
        
        if (response.error) {
          // Keep UI functional without hard failure; show placeholders
          setError(null);
        } else if (response.data?.success && response.data.data) {
          setContactInfo(response.data.data);
        }
      } catch (err) {
        // Suppress noisy network errors; allow page to render
        setError(null);
      } finally {
        setLoading(false);
      }
    }

    fetchContactInfo();
  }, []);

  return { contactInfo, loading, error };
}
