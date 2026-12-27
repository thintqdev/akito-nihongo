import type { Metadata } from "next";
import { Review } from "@/components/review";

export const metadata: Metadata = { title: "Ôn tập" };
export default function Page() { return <Review />; }
