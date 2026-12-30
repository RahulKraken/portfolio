import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      { source: "/writing", destination: "/blog", permanent: false },
      { source: "/writing/:slug", destination: "/blog", permanent: false },
      { source: "/notes", destination: "/blog", permanent: false },
      { source: "/notes/:slug", destination: "/blog", permanent: false },
      // Rooms used to be standalone pages; they live in the 3D room now
      { source: "/:room(track|strength|music|building|engineering)", destination: "/room", permanent: false },
      { source: "/:gone(contact|credits|obsessions)", destination: "/", permanent: false },
    ];
  },
};

export default nextConfig;
