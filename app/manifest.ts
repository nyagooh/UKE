import type { MetadataRoute } from "next";
import { seo } from "@/lib/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Uke",
    short_name: "Uke",
    description: seo.description,
    start_url: "/",
    display: "standalone",
    background_color: "#F5F0E6",
    theme_color: "#391525",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
