import type { Metadata, Viewport } from "next";
import "@fontsource/m-plus-rounded-1c/500.css";
import "@fontsource/m-plus-rounded-1c/800.css";
import "@fontsource/klee-one/600.css";
import "./globals.css";
import { AutoSync } from "@/components/auto-sync";

export const metadata: Metadata = {
  applicationName: "Akito Nihongo",
  appleWebApp: { capable: true, title: "Akito", statusBarStyle: "default" },
  title: { default: "Akito Nihongo: học tiếng Nhật N3, N2, N1", template: "%s | Akito Nihongo" },
  description: "Học tiếng Nhật trung cao cấp theo lộ trình từng cấp N3, N2, N1 cùng Neko-chan, cô mèo tam thể làm trưởng ga.",
};
export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#e6f1f5" }, { media: "(prefers-color-scheme: dark)", color: "#131a2e" }],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="vi"><body>{children}<AutoSync /></body></html>;
}
