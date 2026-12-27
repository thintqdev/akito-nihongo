import { conjFile, dataFiles, dictFile, extraFile, LEVEL_SLUGS, quizFile } from "@/lib/data";
import type { LevelSlug, QuizKind } from "@/lib/types";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return LEVEL_SLUGS.flatMap((level) => dataFiles(level).map((f) => ({ level, file: `${f}.json` })));
}

export async function GET(_: Request, { params }: { params: Promise<{ level: string; file: string }> }) {
  const p = await params;
  const level = p.level as LevelSlug;
  const file = p.file.replace(".json", "");
  if (file === "dict") return Response.json(dictFile(level));
  if (file === "extra") return Response.json(extraFile(level));
  if (file === "conj") return Response.json(conjFile(level));
  return Response.json(quizFile(level, file.replace("quiz-", "") as QuizKind));
}
