import { createFileRoute } from "@tanstack/react-router";
import { PillarGuideView } from "@/components/pillar-guide-view";
import { pageHead } from "@/lib/i18n";
export const Route = createFileRoute("/movement")({
  head: () => pageHead("en", "movement"),
  component: () => <PillarGuideView guide="movement" />,
});
