import type { Metadata } from "next";
import { Suspense } from "react";
import { Route } from "@/components/route";
import { LEVEL_SLUGS, levelStages } from "@/lib/data";
import { lineOf } from "@/lib/stations";
import type { LevelSlug } from "@/lib/types";

export const dynamicParams = false;
export const generateStaticParams = () => LEVEL_SLUGS.map((level) => ({ level }));
type Props = { params: Promise<{ level: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = lineOf((await params).level);
  return { title: `Lộ trình ${l.name}: ${l.route}` };
}
export default async function Page({ params }: Props) {
  const level = (await params).level as LevelSlug;
  return <Suspense><Route slug={level} stages={levelStages(level)} /></Suspense>;
}
