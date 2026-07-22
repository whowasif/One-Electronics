"use client";
import { useState, useEffect } from "react";
import { useGetContactInfoQuery, useUpsertContactInfoMutation, useGetMessagesQuery, useDeleteMessageMutation } from "@/redux/contact/contactApi";
import { notifyError, notifySuccess } from "@/utils/toast";

interface EmailPhone {
  id: string;
  value: string;
}

const ContactManagement = () => {
  const { data: contactData, isLoading: loadingContact } = useGetContactInfoQuery();
  const { data: messagesData, isLoading: loadingMessages } = useGetMessagesQuery();
  const [upsertContact, { isLoading: saving }] = useUpsertContactInfoMutation();
  const [deleteMessage] = useDeleteMessageMutation();
  const contact: any = (contactData as any)?.data ?? contactData ?? {};
  const messages = (messagesData?.messages || messagesData?.data || []) as any[];

  const [form, setForm] = useState({
    head_quarter: "",
    factory: "",
    emails: [] as EmailPhone[],
    phones: [] as EmailPhone[],
    business_hours: "",
    address_coordinate: "",
    insta: "",
    fb: "",
    youtube: "",
    linkedin: "",
    whatsapp: "",
  });

  // Load contact data into form when available
  useEffect(() => {
    if (contact && Object.keys(contact).length > 0) {
      setForm({
        head_quarter: contact.head_quarter || "",
        factory: contact.factory || "",
        emails: contact.emails ? contact.emails.split(',').map((e: string, i: number) => ({ id: `email-${i}`, value: e.trim() })) : [{ id: 'email-0', value: '' }],
        phones: contact.phones ? contact.phones.split(',').map((p: string, i: number) => ({ id: `phone-${i}`, value: p.trim() })) : [{ id: 'phone-0', value: '' }],
        business_hours: contact.business_hours || "",
        address_coordinate: contact.address_coordinate || "",
        insta: contact.insta || "",
        fb: contact.fb || "",
        youtube: contact.youtube || "",
        linkedin: contact.linkedin || "",
        whatsapp: contact.whatsapp || "",
      });
    } else if (!loadingContact && Object.keys(contact).length === 0) {
      // Initialize with empty arrays if no data
      setForm(prev => ({
        ...prev,
        emails: [{ id: 'email-0', value: '' }],
        phones: [{ id: 'phone-0', value: '' }],
      }));
    }
  }, [contact, loadingContact]);

  const addEmail = () => {
    setForm({
      ...form,
      emails: [...form.emails, { id: `email-${Date.now()}`, value: '' }]
    });
  };

  const removeEmail = (id: string) => {
    if (form.emails.length > 1) {
      setForm({
        ...form,
        emails: form.emails.filter(e => e.id !== id)
      });
    }
  };

  const updateEmail = (id: string, value: string) => {
    setForm({
      ...form,
      emails: form.emails.map(e => e.id === id ? { ...e, value } : e)
    });
  };

  const addPhone = () => {
    setForm({
      ...form,
      phones: [...form.phones, { id: `phone-${Date.now()}`, value: '' }]
    });
  };

  const removePhone = (id: string) => {
    if (form.phones.length > 1) {
      setForm({
        ...form,
        phones: form.phones.filter(p => p.id !== id)
      });
    }
  };

  const updatePhone = (id: string, value: string) => {
    setForm({
      ...form,
      phones: form.phones.map(p => p.id === id ? { ...p, value } : p)
    });
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    
    // Validate emails
    const emailValues = form.emails.filter(e => e.value.trim()).map(e => e.value.trim());
    for (const email of emailValues) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        notifyError(`Invalid email: ${email}`);
        return;
      }
    }

    // Validate social URLs
    const socialUrls = [
      { name: 'Instagram', value: form.insta },
      { name: 'Facebook', value: form.fb },
      { name: 'YouTube', value: form.youtube },
      { name: 'LinkedIn', value: form.linkedin },
    ];
    
    for (const social of socialUrls) {
      if (social.value && !/^https?:\/\/.+/.test(social.value)) {
        notifyError(`Invalid URL for ${social.name}. Must start with http:// or https://`);
        return;
      }
    }

    try {
      const payload = {
        head_quarter: form.head_quarter,
        factory: form.factory,
        emails: emailValues.join(', '),
        phones: form.phones.filter(p => p.value.trim()).map(p => p.value.trim()).join(', '),
        business_hours: form.business_hours,
        address_coordinate: form.address_coordinate,
        insta: form.insta,
        fb: form.fb,
        youtube: form.youtube,
        linkedin: form.linkedin,
        whatsapp: form.whatsapp,
      };
      
      await upsertContact(payload).unwrap();
      notifySuccess("Contact information saved successfully");
    } catch (err: any) {
      notifyError(err?.data?.message || "Save failed");
    }
  };

  const handleDeleteMessage = async (id: number) => {
    if (!confirm("Delete message?")) return;
    try {
      await deleteMessage(id).unwrap();
      notifySuccess("Message deleted");
    } catch (err: any) {
      notifyError(err?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-8">
      {/* Contact Info Form */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-5 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Contact Information Settings</h2>
          <p className="mt-1 text-sm text-gray-500">Manage your organization&apos;s contact details and social media links</p>
        </div>
        
        <div className="p-6">
          {loadingContact ? (
            <div className="py-16 flex justify-center">
              <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Head Office Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  <h3 className="text-lg font-medium text-gray-900">Head Office</h3>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Head Office Address <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={form.head_quarter}
                    onChange={(e) => setForm({ ...form, head_quarter: e.target.value })}
                    placeholder="Enter complete head office address with city, state, and zip code"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    rows={3}
                    required
                  />
                  <p className="mt-1 text-xs text-gray-500">Full address including street, city, state, and postal code</p>
                </div>
              </div>

              {/* Factory Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
                  </svg>
                  <h3 className="text-lg font-medium text-gray-900">Factory Location</h3>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Factory Address
                  </label>
                  <textarea
                    value={form.factory}
                    onChange={(e) => setForm({ ...form, factory: e.target.value })}
                    placeholder="Enter factory or manufacturing facility address"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    rows={3}
                  />
                  <p className="mt-1 text-xs text-gray-500">Optional: Factory or warehouse location</p>
                </div>
              </div>

              {/* Contact Details Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <h3 className="text-lg font-medium text-gray-900">Contact Details</h3>
                </div>

                {/* Email Addresses */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Addresses <span className="text-red-500">*</span>
                  </label>
                  <div className="space-y-2">
                    {form.emails.map((email, index) => (
                      <div key={email.id} className="flex gap-2">
                        <input
                          type="email"
                          value={email.value}
                          onChange={(e) => updateEmail(email.id, e.target.value)}
                          placeholder={`Email ${index + 1} (e.g., info@company.com)`}
                          className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          required={index === 0}
                        />
                        {form.emails.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeEmail(email.id)}
                            className="px-3 py-2 text-red-600 hover:bg-red-50 border border-red-200 rounded-lg transition-colors"
                            title="Remove email"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                            </svg>
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addEmail}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 border border-blue-200 rounded-lg transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Add Another Email
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">Separate email addresses for different departments</p>
                </div>

                {/* Phone Numbers */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Numbers <span className="text-red-500">*</span>
                  </label>
                  <div className="space-y-2">
                    {form.phones.map((phone, index) => (
                      <div key={phone.id} className="flex gap-2">
                        <input
                          type="tel"
                          value={phone.value}
                          onChange={(e) => updatePhone(phone.id, e.target.value)}
                          placeholder={`Phone ${index + 1} (e.g., +1 234 567 8900)`}
                          className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          required={index === 0}
                        />
                        {form.phones.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removePhone(phone.id)}
                            className="px-3 py-2 text-red-600 hover:bg-red-50 border border-red-200 rounded-lg transition-colors"
                            title="Remove phone"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                            </svg>
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addPhone}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 border border-blue-200 rounded-lg transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Add Another Phone
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">Include country code for international numbers</p>
                </div>
              </div>

              {/* Business Hours */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="text-lg font-medium text-gray-900">Business Hours</h3>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Operating Hours
                  </label>
                  <textarea
                    value={form.business_hours}
                    onChange={(e) => setForm({ ...form, business_hours: e.target.value })}
                    placeholder="Monday - Friday: 9:00 AM - 6:00 PM&#10;Saturday: 10:00 AM - 4:00 PM&#10;Sunday: Closed"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono text-sm"
                    rows={4}
                  />
                  <p className="mt-1 text-xs text-gray-500">Enter your business hours (one line per day or time slot)</p>
                </div>
              </div>

              {/* Map Coordinates */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <h3 className="text-lg font-medium text-gray-900">Map Location</h3>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Google Maps Embed URL or Coordinates
                  </label>
                  <input
                    type="text"
                    value={form.address_coordinate}
                    onChange={(e) => setForm({ ...form, address_coordinate: e.target.value })}
                    placeholder="https://www.google.com/maps/embed?pb=..."
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="mt-1 text-xs text-gray-500">Paste Google Maps embed URL or coordinates (lat, long)</p>
                  
                  {/* Map Preview */}
                  {form.address_coordinate && form.address_coordinate.includes('maps') && (
                    <div className="mt-3 rounded-lg overflow-hidden border border-gray-200">
                      <iframe
                        src={form.address_coordinate}
                        width="100%"
                        height="300"
                        style={{ border: 0 }}
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        title="Location Map Preview"
                      ></iframe>
                    </div>
                  )}
                </div>
              </div>

              {/* Social Media Links */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
                  </svg>
                  <h3 className="text-lg font-medium text-gray-900">Social Media</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Instagram */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-pink-600" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                        </svg>
                        Instagram
                      </div>
                    </label>
                    <input
                      type="url"
                      value={form.insta}
                      onChange={(e) => setForm({ ...form, insta: e.target.value })}
                      placeholder="https://instagram.com/yourcompany"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Facebook */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-blue-700" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                        </svg>
                        Facebook
                      </div>
                    </label>
                    <input
                      type="url"
                      value={form.fb}
                      onChange={(e) => setForm({ ...form, fb: e.target.value })}
                      placeholder="https://facebook.com/yourcompany"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* YouTube */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                        </svg>
                        YouTube
                      </div>
                    </label>
                    <input
                      type="url"
                      value={form.youtube}
                      onChange={(e) => setForm({ ...form, youtube: e.target.value })}
                      placeholder="https://youtube.com/@yourcompany"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* LinkedIn */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-blue-800" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                        </svg>
                        LinkedIn
                      </div>
                    </label>
                    <input
                      type="url"
                      value={form.linkedin}
                      onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
                      placeholder="https://linkedin.com/company/yourcompany"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* WhatsApp */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.67-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.076 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421-7.403h-.004a9.87 9.87 0 00-5.031 1.378c-3.055 2.289-4.909 5.783-4.909 9.541 0 1.052.215 2.074.645 3.064L1.7 23.618l3.383-1.118c.928.519 1.969.757 3.029.757 5.348 0 9.703-4.354 9.703-9.701 0-2.593-.994-5.03-2.801-6.864-1.808-1.835-4.208-2.835-6.835-2.835z"/>
                        </svg>
                        WhatsApp
                      </div>
                    </label>
                    <input
                      type="text"
                      value={form.whatsapp}
                      onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                      placeholder="+1234567890 or https://wa.me/1234567890"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <p className="mt-1 text-xs text-gray-500">Enter phone number with country code (e.g., +1234567890) or WhatsApp link</p>
                  </div>
                </div>
                <p className="text-xs text-gray-500">Enter complete URLs including https:// for social media links</p>
              </div>

              {/* Submit Button */}
              <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                <p className="text-sm text-gray-500">
                  <span className="text-red-500">*</span> Required fields
                </p>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {saving ? (
                    <>
                      <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Saving...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                      </svg>
                      Save Contact Information
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Messages Section - Unchanged */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-5 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Contact Messages</h2>
          <p className="mt-1 text-sm text-gray-500">Messages received from your website contact form</p>
        </div>
        
        <div className="p-6">
          {loadingMessages ? (
            <div className="py-16 flex justify-center">
              <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : messages.length === 0 ? (
            <div className="py-12 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
              <p className="mt-2 text-gray-500">No messages yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Message</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {messages.map((m) => (
                    <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 text-sm text-gray-700 font-medium">{m.id}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{m.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{m.email}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate" title={m.subject}>{m.subject}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 max-w-md truncate" title={m.message}>{m.message}</td>
                      <td className="px-4 py-3 text-sm text-right">
                        <button
                          onClick={() => handleDeleteMessage(m.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-red-600 hover:bg-red-50 border border-red-200 rounded-md transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContactManagement;