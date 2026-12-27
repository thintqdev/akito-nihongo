import type { Metadata } from "next";
import { LessonPlayer } from "@/components/lesson-player";
import { allLessonIds, getLesson } from "@/lib/data";

export const dynamicParams = false;
export const generateStaticParams = () => allLessonIds().map((id) => ({ id }));
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = getLesson((await params).id);
  return { title: `${l.level.toUpperCase()} bài ${l.no}: ${l.title}` };
}
export default async function Page({ params }: Props) {
  return <main><LessonPlayer lesson={getLesson((await params).id)} /></main>;
}
