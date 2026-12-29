import type { NextConfig } from "next";
import imageWidths from "./lib/image-widths.json";

const nextConfig: NextConfig = {
  // Hide the Next.js dev badge (bottom-left "N") so it doesn't sit on the footer while previewing.
  devIndicators: false,
  // The page is plain files in /out, which Cloudflare serves for free. The form is handled by /worker.
  output: "export",
  images: { loader: "custom", loaderFile: "./lib/image-loader.ts", deviceSizes: imageWidths, imageSizes: [] },
};

export default nextConfig;
