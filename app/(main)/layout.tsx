import { Footer } from "@/components/footer";
import { Nav } from "@/components/nav";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      {/* Cao ít nhất một màn hình để chân trang không chen vào lúc đang ôn hay làm bài */}
      <main className="mx-auto min-h-[calc(100dvh-4.75rem)] max-w-5xl px-4 pt-4 pb-28 sm:px-6 md:pt-6 md:pb-16">{children}</main>
      <Footer />
    </>
  );
}
