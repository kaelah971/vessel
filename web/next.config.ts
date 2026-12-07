import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  outputFileTracingRoot: __dirname,
  outputFileTracingIncludes: {
    "/api/download/video": ["./public/video/vessel-demo-3min.mp4", "./public/video/vessel-demo.mp4"],
    "/api/download/brand": ["./public/brand/**/*"],
  },
};
export default nextConfig;
