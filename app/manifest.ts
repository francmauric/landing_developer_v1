import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FRAM_CODE — Web Engineering & Custom Software",
    short_name: "FRAM_CODE",
    description:
      "Sitios web de alto impacto y aplicaciones a medida para negocios: reservas, dashboards, CRM y automatizaciones.",
    start_url: "/",
    display: "standalone",
    background_color: "#09090b",
    theme_color: "#09090b",
    icons: [
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
