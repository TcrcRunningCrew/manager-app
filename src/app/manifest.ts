import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "T.C.R.C 러닝크루",
    short_name: "TCRC",
    description: "T.C.R.C 러닝크루 출석 및 관리",
    id: "/",
    start_url: "/",
    scope: "/",
    lang: "ko",
    display: "standalone",
    background_color: "#0B0D10",
    theme_color: "#0B0D10",
    orientation: "portrait",
    categories: ["sports", "fitness"],
    // 앱 아이콘을 길게 누르면 나오는 메뉴
    shortcuts: [
      { name: "출석하기", url: "/checkout", icons: [{ src: "/api/icons/192", sizes: "192x192" }] },
      { name: "랭킹 보기", url: "/ranking", icons: [{ src: "/api/icons/192", sizes: "192x192" }] },
    ],
    icons: [
      {
        src: "/api/icons/192",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/api/icons/512",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/api/icons/512",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
