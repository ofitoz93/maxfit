import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MAX-FİT Professional Solutions",
    short_name: "MAX-FİT",
    start_url: "/tr",
    display: "browser",
    background_color: "#17191b",
    theme_color: "#17191b",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
