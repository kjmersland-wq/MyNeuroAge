import { createFileRoute } from "@tanstack/react-router";
import { ProgressView } from "@/components/progress-view";
import { pageHead } from "@/lib/i18n";
export const Route = createFileRoute("/pl/progress")({
  head: () => pageHead("pl", "progress"),
  component: ProgressView,
});
