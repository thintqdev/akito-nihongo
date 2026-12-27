import { Home } from "@/components/home";
import { LEVEL_SLUGS, levelLessons, levelStages } from "@/lib/data";
import type { LevelSlug } from "@/lib/types";

export default function Page() {
  const levels = Object.fromEntries(LEVEL_SLUGS.map((s) => [s, levelLessons(s).map((l) => ({
    id: l.id, no: l.no, title: l.title, part: l.part, counts: l.counts, sections: l.sections,
  }))])) as Record<LevelSlug, HomeLesson[]>;
  const stages = Object.fromEntries(LEVEL_SLUGS.map((s) => [s, levelStages(s).map((x) => x.lessons.map((l) => l.id))])) as Record<LevelSlug, string[][]>;
  return <Home levels={levels} stages={stages} />;
}
type HomeLesson = React.ComponentProps<typeof Home>["levels"]["n3"][number];
