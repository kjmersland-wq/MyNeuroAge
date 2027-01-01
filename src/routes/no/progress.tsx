import { createFileRoute } from "@tanstack/react-router";
import { ProgressView } from "@/components/progress-view";
import { pageHead } from "@/lib/i18n";
export const Route = createFileRoute("/no/progress")({
  head: () => pageHead("no", "progress"),
  component: ProgressView,
});
