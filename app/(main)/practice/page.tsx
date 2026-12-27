import type { Metadata } from "next";
import { Practice } from "@/components/practice";

export const metadata: Metadata = { title: "Luyện đề" };
export default function Page() { return <Practice />; }
