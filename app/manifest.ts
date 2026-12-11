import type { MetadataRoute } from "next";

import { personData } from "@/shared/config/content/person";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${personData.nameRu} — ${personData.roleLine}`,
    short_name: personData.nickname,
    description: personData.description,
    lang: "ru",
    start_url: "/",
    display: "standalone",
    background_color: "#141818",
    theme_color: "#141818",
    icons: [{ src: "/logo_mobile.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
