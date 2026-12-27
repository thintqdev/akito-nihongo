import type { MetadataRoute } from "next";

/** Thông tin khi thêm app vào màn hình chính. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Akito Nihongo",
    short_name: "Akito",
    description: "Học tiếng Nhật từ bảng chữ cái đến N1 cùng Neko-chan, cô mèo trưởng ga.",
    lang: "vi",
    start_url: "/",
    display: "standalone",
    background_color: "#fdf1d8",
    theme_color: "#e6f1f5",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      // Android tự cắt tròn hoặc bo góc, nên bản này chừa lề rộng hơn.
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Ôn tập", url: "/review", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Luyện đề", url: "/practice", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
