import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async redirects() {
    return [
      // /coastline was the old booking-flow prefix. /sort and /explore were
      // side flows that didn't earn their place in a booking-widget demo.
      // Everything funnels into /book now.
      { source: "/coastline", destination: "/book", permanent: false },
      { source: "/coastline/:path*", destination: "/book/:path*", permanent: false },
      { source: "/sort", destination: "/book", permanent: false },
      { source: "/explore", destination: "/book", permanent: false },
      { source: "/explore/:path*", destination: "/book", permanent: false },
    ];
  },
};

export default nextConfig;
