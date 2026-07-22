import Link from 'next/link';
import { Plus_Jakarta_Sans } from 'next/font/google';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400','500','600','700'], display: 'swap' });

export default function NotFound() {
  return (
    <main className={`${jakarta.className} w-full min-h-screen flex items-center justify-center bg-white text-[#191919]`}>
      <div className="text-center px-6">
        <h1 className="text-6xl md:text-8xl font-bold mb-4">404</h1>
        <p className="text-lg md:text-xl mb-6">Page not found</p>
        <Link href="/" className="inline-block px-6 py-3 bg-black text-[#ffde59] rounded-full font-semibold hover:bg-neutral-900 transition">
          Go Home
        </Link>
      </div>
    </main>
  );
}
