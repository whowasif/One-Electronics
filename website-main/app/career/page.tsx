"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import SiteNav from "../components/SiteNav";
import Reveal from "../components/Reveal";
import api from "@/lib/api";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400","500","600","700"], display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], weight: ["400","600","700"], display: "swap" });

interface CareerPost {
  id: number;
  position: string;
  title: string;
  short_details: string;
  location: string;
  job_type: string;
}

export default function CareerPage() {
  const [posts, setPosts] = useState<CareerPost[]>([]);
  const [positions, setPositions] = useState<string[]>(["All"]);
  const [active, setActive] = useState<string>("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [selectedJob, setSelectedJob] = useState<CareerPost | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const res = await api.getCareers();
        if (res.error) {
          setError(res.error);
          return;
        }
        const data = (res.data as any)?.data;
        if (data) {
          setPosts(data.posts || []);
          setPositions(["All", ...(data.positions || [])]);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load careers");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const filtered = useMemo(() => {
    if (active === "All") return posts;
    return posts.filter(p => p.position === active);
  }, [active, posts]);

  const handleApplyClick = (job: CareerPost) => {
    setSelectedJob(job);
    setShowApplicationForm(true);
  };

  const closeApplicationForm = () => {
    setShowApplicationForm(false);
    setSelectedJob(null);
  };

  // Submit application via backend (handles Cloudinary upload)
  async function submitApplicationViaBackend() {
    console.log('=== submitApplicationViaBackend called ===');
    
    if (!selectedJob) {
      console.error('No job selected');
      throw new Error('No job selected');
    }
    if (!formCvFile) {
      console.error('No CV file selected');
      throw new Error('Please upload your CV file');
    }
    if (!formName.trim()) {
      console.error('Name is empty');
      throw new Error('Please enter your name');
    }
    if (!formEmail.trim()) {
      console.error('Email is empty');
      throw new Error('Please enter your email');
    }
    if (!formPhone.trim()) {
      console.error('Phone is empty');
      throw new Error('Please enter your phone number');
    }
    
    console.log('Creating FormData...');
    const fd = new FormData();
    fd.append('name', formName.trim());
    fd.append('email', formEmail.trim());
    fd.append('phone', formPhone.trim());
    fd.append('cv_file', formCvFile, formCvFile.name);
    fd.append('application_post_id', String(selectedJob.id));
    fd.append('position', selectedJob.position);
    
    console.log('FormData contents:');
    for (const [key, value] of fd.entries()) {
      console.log(`  ${key}:`, value instanceof File ? `File(${value.name}, ${value.size} bytes)` : value);
    }
    
    console.log('Calling API...');
    const res = await api.submitApplicationMultipart(fd);
    console.log('API response:', res);
    
    if (res.error) {
      console.error('API returned error:', res.error);
      throw new Error(res.error);
    }
    return res.data;
  }

  // Submit to talent pool (no job selected - empty application_post_id and position)
  async function submitToTalentPool() {
    console.log('=== submitToTalentPool called ===');
    
    if (!poolCvFile) {
      console.error('No CV file selected');
      throw new Error('Please upload your CV file');
    }
    if (!poolName.trim()) {
      console.error('Name is empty');
      throw new Error('Please enter your name');
    }
    if (!poolEmail.trim()) {
      console.error('Email is empty');
      throw new Error('Please enter your email');
    }
    if (!poolPhone.trim()) {
      console.error('Phone is empty');
      throw new Error('Please enter your phone number');
    }
    
    console.log('Creating FormData for talent pool...');
    const fd = new FormData();
    fd.append('name', poolName.trim());
    fd.append('email', poolEmail.trim());
    fd.append('phone', poolPhone.trim());
    fd.append('cv_file', poolCvFile, poolCvFile.name);
    fd.append('application_post_id', ''); // Empty for talent pool
    fd.append('position', ''); // Empty for talent pool
    
    console.log('FormData contents:');
    for (const [key, value] of fd.entries()) {
      console.log(`  ${key}:`, value instanceof File ? `File(${value.name}, ${value.size} bytes)` : value);
    }
    
    console.log('Calling API...');
    const res = await api.submitApplicationMultipart(fd);
    console.log('API response:', res);
    
    if (res.error) {
      console.error('API returned error:', res.error);
      throw new Error(res.error);
    }
    return res.data;
  }

  // Modal form state
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formCvFile, setFormCvFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);

  // Talent Pool form state
  const [poolName, setPoolName] = useState('');
  const [poolEmail, setPoolEmail] = useState('');
  const [poolPhone, setPoolPhone] = useState('');
  const [poolCvFile, setPoolCvFile] = useState<File | null>(null);
  const [poolSubmitting, setPoolSubmitting] = useState(false);
  const [poolMessage, setPoolMessage] = useState<string | null>(null);

  return (
    <main className={`${jakarta.className} w-full text-[#191919] bg-white`}>
      <SiteNav />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#ffde59] to-[#ffc700] overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 pt-32 pb-20 md:pt-40 md:pb-28">
          <Reveal>
            <h1 className={`${fraunces.className} text-5xl md:text-7xl font-bold tracking-tight`}>
              Join Our Team
            </h1>
            <p className="mt-6 text-xl md:text-2xl text-neutral-800 max-w-3xl">
              Build your career with Bangladesh&apos;s leading electronics manufacturer.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 md:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className={`${fraunces.className} text-4xl md:text-5xl font-bold text-center mb-4`}>
            A great range of benefits for every employee
          </h2>
          
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            {/* Flexible Working Hour */}
            <div className="bg-[#ffde59] rounded-2xl p-8 text-center hover:bg-[#ffd43b] transition-colors">
              <div className="flex justify-center mb-6">
                <svg className="w-16 h-16 text-[#ff6b4a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
              <h3 className={`${fraunces.className} text-2xl font-bold text-neutral-900`}>Flexible Working Hour</h3>
            </div>

            {/* Company Activities */}
            <div className="bg-[#ffde59] rounded-2xl p-8 text-center hover:bg-[#ffd43b] transition-colors">
              <div className="flex justify-center mb-6">
                <svg className="w-16 h-16 text-[#ff6b4a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                </svg>
              </div>
              <h3 className={`${fraunces.className} text-2xl font-bold text-neutral-900`}>Company Activities</h3>
            </div>

            {/* Awesome Co-workers */}
            <div className="bg-[#ffde59] rounded-2xl p-8 text-center hover:bg-[#ffd43b] transition-colors">
              <div className="flex justify-center mb-6">
                <svg className="w-16 h-16 text-[#ff6b4a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
                </svg>
              </div>
              <h3 className={`${fraunces.className} text-2xl font-bold text-neutral-900`}>Awesome Co-workers</h3>
            </div>

            {/* Transparency */}
            <div className="bg-[#ffde59] rounded-2xl p-8 text-center hover:bg-[#ffd43b] transition-colors">
              <div className="flex justify-center mb-6">
                <svg className="w-16 h-16 text-[#ff6b4a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"/>
                </svg>
              </div>
              <h3 className={`${fraunces.className} text-2xl font-bold text-neutral-900`}>Transparency</h3>
            </div>

            {/* Competitive Salary */}
            <div className="bg-[#ffde59] rounded-2xl p-8 text-center hover:bg-[#ffd43b] transition-colors">
              <div className="flex justify-center mb-6">
                <svg className="w-16 h-16 text-[#ff6b4a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/>
                </svg>
              </div>
              <h3 className={`${fraunces.className} text-2xl font-bold text-neutral-900`}>Competitive Salary</h3>
            </div>

            {/* Growth Opportunity */}
            <div className="bg-[#ffde59] rounded-2xl p-8 text-center hover:bg-[#ffd43b] transition-colors">
              <div className="flex justify-center mb-6">
                <svg className="w-16 h-16 text-[#ff6b4a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/>
                </svg>
              </div>
              <h3 className={`${fraunces.className} text-2xl font-bold text-neutral-900`}>Growth Opportunity</h3>
            </div>
          </div>
        </div>
      </section>

      {/* Job Openings */}
      <section className="py-20 md:py-28 bg-[#ffde59]">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className={`${fraunces.className} text-4xl md:text-5xl font-bold text-center mb-12`}>
            Open Positions
          </h2>

          {/* Position Filter */}
          <div className="flex gap-3 flex-wrap justify-center mb-12">
            {positions.map(pos => (
              <button
                key={pos}
                onClick={() => setActive(pos)}
                className={`px-5 py-2.5 rounded-full font-medium text-sm transition-all ${
                  active === pos ? "bg-white text-[#191919] shadow-md" : "bg-white/70 text-neutral-700 hover:bg-white"
                }`}
              >
                {pos === "All" ? "All Departments" : pos}
              </button>
            ))}
          </div>

          {/* Jobs List */}
          {loading && <p className="text-center text-neutral-700">Loading jobs...</p>}
          {error && <p className="text-center text-red-600">{error}</p>}

          <div className="space-y-5">
            {filtered.map((job, idx) => (
              <Reveal key={job.id} delay={idx * 0.05}>
                <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex-1">
                      <h3 className={`${fraunces.className} text-2xl font-bold mb-2`}>{job.title}</h3>
                      <p className="text-neutral-600 mb-4">{job.short_details}</p>
                      <div className="flex flex-wrap gap-3 items-center text-sm">
                        <span className="px-3 py-1.5 bg-neutral-100 text-neutral-800 rounded-md font-medium">
                          {job.position}
                        </span>
                        <span className="flex items-center gap-1.5 text-neutral-600">
                          <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/>
                          </svg>
                          {job.location}
                        </span>
                        <span className="flex items-center gap-1.5 text-neutral-600">
                          <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd"/>
                          </svg>
                          {job.job_type}
                        </span>
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <button 
                        onClick={() => handleApplyClick(job)}
                        className="w-full md:w-auto px-6 py-3 bg-neutral-900 text-white rounded-full font-medium hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2"
                      >
                        Apply Now
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {!loading && !error && filtered.length === 0 && (
            <p className="text-center mt-8 text-neutral-700">No jobs found for &quot;{active}&quot;.</p>
          )}
        </div>
      </section>

      {/* Talent Pool Section */}
      <section className="py-20 md:py-28 bg-neutral-100">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className={`${fraunces.className} text-4xl md:text-5xl font-bold text-center mb-4`}>
            Join Our Talent Pool for Exciting Future Roles!
          </h2>
          <p className="text-center text-neutral-600 mb-12 max-w-2xl mx-auto">
            We are opening new vacancies every day. Send us your CV and we&apos;ll keep your resume on file for future references.
          </p>

          <form className="space-y-5" onSubmit={async (e) => {
            e.preventDefault();
            try {
              setPoolSubmitting(true);
              setPoolMessage(null);
              
              console.log('=== Talent Pool Form Submission ===');
              console.log('Pool Name:', poolName);
              console.log('Pool Email:', poolEmail);
              console.log('Pool Phone:', poolPhone);
              console.log('Pool CV File:', poolCvFile);
              
              await submitToTalentPool();
              setPoolMessage('✓ Application submitted successfully! We\'ll keep your resume on file.');
              // Clear form
              setPoolName(''); setPoolEmail(''); setPoolPhone(''); setPoolCvFile(null);
            } catch (err: any) {
              console.error('=== Talent Pool Submission Error ===');
              console.error('Error:', err);
              setPoolMessage(err.message || 'Submission failed. Please try again.');
            } finally {
              setPoolSubmitting(false);
            }
          }}>
            <div className="relative">
              <input
                type="text"
                placeholder="Your Name"
                className="w-full px-5 py-4 bg-white border border-neutral-300 rounded-lg focus:outline-none focus:border-neutral-900 transition-colors"
                value={poolName}
                onChange={(e) => setPoolName(e.target.value)}
                required
              />
              <svg className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
              </svg>
            </div>

            <div className="relative">
              <input
                type="tel"
                placeholder="Phone Number"
                className="w-full px-5 py-4 bg-white border border-neutral-300 rounded-lg focus:outline-none focus:border-neutral-900 transition-colors"
                value={poolPhone}
                onChange={(e) => setPoolPhone(e.target.value)}
                required
              />
              <svg className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
              </svg>
            </div>

            <div className="relative">
              <input
                type="email"
                placeholder="Email Address"
                className="w-full px-5 py-4 bg-white border border-neutral-300 rounded-lg focus:outline-none focus:border-neutral-900 transition-colors"
                value={poolEmail}
                onChange={(e) => setPoolEmail(e.target.value)}
                required
              />
              <svg className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
              </svg>
            </div>
            <p className="text-sm text-neutral-600">
              Please make sure you enter the email address correctly. We will send further instruction to this email.
            </p>

            <div className="relative">
              <input
                type="file"
                id="cv-upload"
                className="hidden"
                accept=".pdf,.doc,.docx"
                onChange={(e) => setPoolCvFile(e.target.files?.[0] || null)}
                required
              />
              <label
                htmlFor="cv-upload"
                className="w-full px-5 py-4 bg-white border border-neutral-300 rounded-lg flex items-center justify-between cursor-pointer hover:border-neutral-900 transition-colors"
              >
                <span className="text-neutral-500">{poolCvFile ? poolCvFile.name : 'Upload CV'}</span>
                <svg className="w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
                </svg>
              </label>
            </div>

            {poolMessage && (
              <div className={`p-4 rounded-lg ${poolMessage.includes('✓') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                {poolMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={poolSubmitting}
              className="px-8 py-3 bg-[#ff6b4a] text-white rounded-lg font-medium hover:bg-[#ff5436] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {poolSubmitting ? 'Submitting...' : 'Send'}
            </button>
          </form>
        </div>
      </section>

      {/* Application Form Modal */}
      {showApplicationForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6" onClick={closeApplicationForm}>
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-neutral-200 px-8 py-6 flex items-center justify-between rounded-t-2xl">
              <div>
                <h3 className={`${fraunces.className} text-3xl font-bold`}>Apply for Position</h3>
                {selectedJob && (
                  <p className="text-neutral-600 mt-1">{selectedJob.title} - {selectedJob.position}</p>
                )}
              </div>
              <button
                onClick={closeApplicationForm}
                className="w-10 h-10 rounded-full bg-neutral-100 hover:bg-neutral-200 transition-colors flex items-center justify-center"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            </div>
            
            <div className="px-8 py-8">
              <form className="space-y-5" onSubmit={async (e) => {
                e.preventDefault();
                if (!selectedJob) return;
                try {
                  setSubmitting(true);
                  setSubmitMessage(null);
                  
                  console.log('=== Form Submission Debug ===');
                  console.log('Selected Job:', selectedJob);
                  console.log('Form Name:', formName);
                  console.log('Form Email:', formEmail);
                  console.log('Form Phone:', formPhone);
                  console.log('Form CV File:', formCvFile);
                  
                  await submitApplicationViaBackend();
                  setSubmitMessage('Application submitted successfully.');
                  // optionally clear and close
                  setFormName(''); setFormEmail(''); setFormPhone(''); setFormCvFile(null);
                  setTimeout(() => closeApplicationForm(), 1200);
                } catch (err: any) {
                  console.error('=== Submission Error ===');
                  console.error('Error object:', err);
                  console.error('Error message:', err.message);
                  console.error('Error stack:', err.stack);
                  setSubmitMessage(err.message || 'Submission failed.');
                } finally {
                  setSubmitting(false);
                }
              }}>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Your Name"
                    className="w-full px-5 py-4 bg-white border border-neutral-300 rounded-lg focus:outline-none focus:border-neutral-900 transition-colors"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                  />
                  <svg className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                  </svg>
                </div>

                <div className="relative">
                  <input
                    type="tel"
                    placeholder="Phone Number"
                    className="w-full px-5 py-4 bg-white border border-neutral-300 rounded-lg focus:outline-none focus:border-neutral-900 transition-colors"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                  />
                  <svg className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                  </svg>
                </div>

                <div className="relative">
                  <input
                    type="email"
                    placeholder="Email Address"
                    className="w-full px-5 py-4 bg-white border border-neutral-300 rounded-lg focus:outline-none focus:border-neutral-900 transition-colors"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                  />
                  <svg className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                  </svg>
                </div>
                <p className="text-sm text-neutral-600">
                  Please make sure you enter the email address correctly. We will send further instruction to this email.
                </p>

                <div className="relative">
                  <input
                    type="file"
                    id="cv-upload-modal"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setFormCvFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                  <label
                    htmlFor="cv-upload-modal"
                    className="w-full px-5 py-4 bg-white border border-neutral-300 rounded-lg flex items-center justify-between cursor-pointer hover:border-neutral-900 transition-colors"
                  >
                    <span className="text-neutral-500">
                      {formCvFile ? formCvFile.name : 'Upload CV'}
                    </span>
                    <svg className="w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
                    </svg>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full px-8 py-3 bg-[#ff6b4a] text-white rounded-lg font-medium hover:bg-[#ff5436] transition-colors disabled:opacity-60"
                  disabled={submitting}
                >
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>

                {submitMessage && (
                  <p className="text-center text-sm mt-3">{submitMessage}</p>
                )}
              </form>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
