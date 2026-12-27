import type { Metadata } from "next";
import { SettingsForm } from "@/components/settings-form";

export const metadata: Metadata = { title: "Cài đặt" };
export default function Page() {
  return <SettingsForm />;
}
