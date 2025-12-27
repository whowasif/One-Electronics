/** @type {import('next').NextConfig} */
const nextConfig = {
  redirects:async()=> {
    return [
      {
        source:'/',
        destination:'/login',
        permanent:false
      }
    ]
  },
  images: {
    // Network-restricted environments may block remote image fetches.
    // Disabling optimization prevents Next.js from fetching upstream images at runtime.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: 'i.ibb.co',
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: 'res.cloudinary.com',
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: 'lh3.googleusercontent.com',
        pathname: "**",
      },
    ],
  },
}

module.exports = nextConfig
