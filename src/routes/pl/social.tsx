import { createFileRoute } from "@tanstack/react-router";
import { PillarGuideView } from "@/components/pillar-guide-view";
import { pageHead } from "@/lib/i18n";
export const Route = createFileRoute("/pl/social")({
  head: () => pageHead("pl", "social"),
  component: () => <PillarGuideView guide="social" />,
});
