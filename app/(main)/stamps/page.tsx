import type { Metadata } from "next";
import { StampBook } from "@/components/stamp-book";
import { LEVEL_SLUGS, levelStages } from "@/lib/data";

export const metadata: Metadata = { title: "Sổ dấu" };
export default function Page() {
  return <StampBook stages={LEVEL_SLUGS.map((s) => levelStages(s).map((x) => x.lessons.map((l) => l.id)))} />;
}
