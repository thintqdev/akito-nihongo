import type { Metadata } from "next";
import { Dictionary } from "@/components/dictionary";

export const metadata: Metadata = { title: "Tra cứu" };
export default function Page() { return <Dictionary />; }
