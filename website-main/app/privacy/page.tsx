import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"], weight: ["400", "600", "700"], display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap" });

export const metadata: Metadata = {
  title: "Privacy Policy | One Electronics",
  description: "Privacy Policy and Data Protection Information for One Electronics",
};

export default function PrivacyPage() {
  const lastUpdated = "December 20, 2025";

  return (
    <main className="w-full overflow-x-hidden bg-white">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#191919] to-[#2a2a2a] text-white py-20 md:py-32">
        <div className="absolute inset-0 opacity-10 bg-[url('/assets/img/pattern.svg')] bg-repeat"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          <h1 className={`text-4xl sm:text-5xl md:text-6xl font-bold text-[#ffde59] mb-4 ${fraunces.className}`}>
            Privacy Policy
          </h1>
          <p className="text-lg sm:text-xl text-white/80 max-w-3xl">
            Your privacy matters to us. Learn how we collect, use, and protect your personal information.
          </p>
          <p className="mt-4 text-sm text-white/60">
            Last Updated: {lastUpdated}
          </p>
        </div>
      </section>

      {/* Content Section */}
      <section className={`max-w-5xl mx-auto px-4 sm:px-6 py-12 md:py-20 ${jakarta.className}`}>
        <div className="prose prose-lg max-w-none">
          
          {/* Introduction */}
          <div className="mb-12">
            <h2 className={`text-3xl font-bold text-[#191919] mb-4 ${fraunces.className}`}>
              1. Introduction
            </h2>
            <p className="text-gray-700 leading-relaxed">
              Welcome to One Electronics ("we," "our," or "us"). We are committed to protecting your personal information and your right to privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website, use our services, or engage with us in any way.
            </p>
            <p className="text-gray-700 leading-relaxed mt-4">
              Please read this privacy policy carefully. If you do not agree with the terms of this privacy policy, please do not access the site or use our services.
            </p>
          </div>

          {/* Information We Collect */}
          <div className="mb-12">
            <h2 className={`text-3xl font-bold text-[#191919] mb-4 ${fraunces.className}`}>
              2. Information We Collect
            </h2>
            
            <h3 className="text-2xl font-semibold text-[#191919] mt-6 mb-3">
              2.1 Personal Information
            </h3>
            <p className="text-gray-700 leading-relaxed">
              We may collect personal information that you voluntarily provide to us when you:
            </p>
            <ul className="list-disc pl-6 mt-3 space-y-2 text-gray-700">
              <li>Register on our website or create an account</li>
              <li>Submit a contact form or inquiry</li>
              <li>Subscribe to our newsletter or marketing communications</li>
              <li>Participate in surveys, promotions, or contests</li>
              <li>Make a purchase or place an order</li>
              <li>Apply for dealer applications or career opportunities</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-4">
              This information may include: name, email address, phone number, mailing address, company name, job title, payment information, and any other information you choose to provide.
            </p>

            <h3 className="text-2xl font-semibold text-[#191919] mt-6 mb-3">
              2.2 Automatic Information
            </h3>
            <p className="text-gray-700 leading-relaxed">
              When you visit our website, we automatically collect certain information about your device, including:
            </p>
            <ul className="list-disc pl-6 mt-3 space-y-2 text-gray-700">
              <li>IP address and browser type</li>
              <li>Operating system and device information</li>
              <li>Referring URLs and pages viewed</li>
              <li>Date and time of visits</li>
              <li>Cookies and similar tracking technologies</li>
            </ul>
          </div>

          {/* How We Use Your Information */}
          <div className="mb-12">
            <h2 className={`text-3xl font-bold text-[#191919] mb-4 ${fraunces.className}`}>
              3. How We Use Your Information
            </h2>
            <p className="text-gray-700 leading-relaxed">
              We use the information we collect for various purposes, including:
            </p>
            <ul className="list-disc pl-6 mt-3 space-y-2 text-gray-700">
              <li>Processing and fulfilling your orders and requests</li>
              <li>Providing customer support and responding to inquiries</li>
              <li>Sending administrative information, updates, and notifications</li>
              <li>Personalizing your experience on our website</li>
              <li>Improving our products, services, and website functionality</li>
              <li>Conducting marketing and promotional activities (with your consent)</li>
              <li>Analyzing usage patterns and trends</li>
              <li>Preventing fraud and ensuring security</li>
              <li>Complying with legal obligations and enforcing our terms</li>
            </ul>
          </div>

          {/* Information Sharing */}
          <div className="mb-12">
            <h2 className={`text-3xl font-bold text-[#191919] mb-4 ${fraunces.className}`}>
              4. Information Sharing and Disclosure
            </h2>
            <p className="text-gray-700 leading-relaxed">
              We do not sell, trade, or rent your personal information to third parties. However, we may share your information in the following circumstances:
            </p>
            
            <h3 className="text-2xl font-semibold text-[#191919] mt-6 mb-3">
              4.1 Service Providers
            </h3>
            <p className="text-gray-700 leading-relaxed">
              We may share your information with third-party service providers who assist us in operating our website, conducting business, or servicing you (e.g., payment processors, hosting providers, email service providers).
            </p>

            <h3 className="text-2xl font-semibold text-[#191919] mt-6 mb-3">
              4.2 Legal Requirements
            </h3>
            <p className="text-gray-700 leading-relaxed">
              We may disclose your information if required by law, court order, or government regulation, or if we believe disclosure is necessary to protect our rights, property, or safety, or that of others.
            </p>

            <h3 className="text-2xl font-semibold text-[#191919] mt-6 mb-3">
              4.3 Business Transfers
            </h3>
            <p className="text-gray-700 leading-relaxed">
              In the event of a merger, acquisition, reorganization, or sale of assets, your information may be transferred as part of that transaction.
            </p>
          </div>

          {/* Data Security */}
          <div className="mb-12">
            <h2 className={`text-3xl font-bold text-[#191919] mb-4 ${fraunces.className}`}>
              5. Data Security
            </h2>
            <p className="text-gray-700 leading-relaxed">
              We implement appropriate technical and organizational security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. These measures include:
            </p>
            <ul className="list-disc pl-6 mt-3 space-y-2 text-gray-700">
              <li>Encryption of sensitive data in transit and at rest</li>
              <li>Secure socket layer (SSL) technology</li>
              <li>Regular security assessments and updates</li>
              <li>Restricted access to personal information</li>
              <li>Employee training on data protection practices</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-4">
              However, no method of transmission over the internet or electronic storage is 100% secure. While we strive to protect your personal information, we cannot guarantee absolute security.
            </p>
          </div>

          {/* Cookies and Tracking */}
          <div className="mb-12">
            <h2 className={`text-3xl font-bold text-[#191919] mb-4 ${fraunces.className}`}>
              6. Cookies and Tracking Technologies
            </h2>
            <p className="text-gray-700 leading-relaxed">
              We use cookies and similar tracking technologies to enhance your browsing experience, analyze site traffic, and understand user behavior. Cookies are small data files stored on your device.
            </p>
            <p className="text-gray-700 leading-relaxed mt-4">
              You can control cookie settings through your browser preferences. However, disabling cookies may affect the functionality of our website.
            </p>
          </div>

          {/* Your Rights */}
          <div className="mb-12">
            <h2 className={`text-3xl font-bold text-[#191919] mb-4 ${fraunces.className}`}>
              7. Your Privacy Rights
            </h2>
            <p className="text-gray-700 leading-relaxed">
              Depending on your location, you may have the following rights regarding your personal information:
            </p>
            <ul className="list-disc pl-6 mt-3 space-y-2 text-gray-700">
              <li><strong>Access:</strong> Request a copy of the personal information we hold about you</li>
              <li><strong>Correction:</strong> Request correction of inaccurate or incomplete information</li>
              <li><strong>Deletion:</strong> Request deletion of your personal information</li>
              <li><strong>Restriction:</strong> Request restriction of processing your information</li>
              <li><strong>Portability:</strong> Request transfer of your information to another service</li>
              <li><strong>Objection:</strong> Object to processing of your information for certain purposes</li>
              <li><strong>Withdraw Consent:</strong> Withdraw consent for marketing communications at any time</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-4">
              To exercise any of these rights, please contact us using the information provided in the "Contact Us" section below.
            </p>
          </div>

          {/* Third-Party Links */}
          <div className="mb-12">
            <h2 className={`text-3xl font-bold text-[#191919] mb-4 ${fraunces.className}`}>
              8. Third-Party Websites
            </h2>
            <p className="text-gray-700 leading-relaxed">
              Our website may contain links to third-party websites. We are not responsible for the privacy practices or content of these external sites. We encourage you to review the privacy policies of any third-party sites you visit.
            </p>
          </div>

          {/* Children's Privacy */}
          <div className="mb-12">
            <h2 className={`text-3xl font-bold text-[#191919] mb-4 ${fraunces.className}`}>
              9. Children's Privacy
            </h2>
            <p className="text-gray-700 leading-relaxed">
              Our services are not directed to individuals under the age of 18. We do not knowingly collect personal information from children. If we become aware that we have collected information from a child without parental consent, we will take steps to delete that information.
            </p>
          </div>

          {/* International Transfers */}
          <div className="mb-12">
            <h2 className={`text-3xl font-bold text-[#191919] mb-4 ${fraunces.className}`}>
              10. International Data Transfers
            </h2>
            <p className="text-gray-700 leading-relaxed">
              Your information may be transferred to and processed in countries other than your country of residence. These countries may have data protection laws that differ from those in your jurisdiction. We ensure appropriate safeguards are in place to protect your information in accordance with this privacy policy.
            </p>
          </div>

          {/* Changes to Policy */}
          <div className="mb-12">
            <h2 className={`text-3xl font-bold text-[#191919] mb-4 ${fraunces.className}`}>
              11. Changes to This Privacy Policy
            </h2>
            <p className="text-gray-700 leading-relaxed">
              We may update this privacy policy from time to time to reflect changes in our practices, technology, legal requirements, or other factors. We will notify you of any material changes by posting the updated policy on our website with a new "Last Updated" date. Your continued use of our services after such changes constitutes acceptance of the updated policy.
            </p>
          </div>

          {/* Contact Information */}
          <div className="mb-12 bg-gray-50 p-6 rounded-lg border-l-4 border-[#ffde59]">
            <h2 className={`text-3xl font-bold text-[#191919] mb-4 ${fraunces.className}`}>
              12. Contact Us
            </h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              If you have any questions, concerns, or requests regarding this privacy policy or our data practices, please contact us:
            </p>
            <div className="space-y-2 text-gray-700">
              <p><strong>One Electronics</strong></p>
              <p>Head Quarter: 260/1, Zinik Garden, Malibagh, Dhaka-1217, Bangladesh</p>
              <p>Factory: 14 Payridash Road, Sutrapur, Dhaka-1100, Bangladesh</p>
              <p>Email: <a href="mailto:info@one-electronics.com" className="text-[#ffde59] hover:underline">info@one-electronics.com</a></p>
              <p>Phone: <a href="tel:09611677820" className="text-[#ffde59] hover:underline">09611677820</a></p>
            </div>
          </div>

          {/* Consent */}
          <div className="mt-12 p-6 bg-[#ffde59]/10 rounded-lg border border-[#ffde59]/30">
            <p className="text-gray-800 font-medium">
              By using our website and services, you acknowledge that you have read and understood this Privacy Policy and agree to the collection, use, and disclosure of your information as described herein.
            </p>
          </div>

        </div>
      </section>
    </main>
  );
}
