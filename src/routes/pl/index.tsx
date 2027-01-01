import { createFileRoute } from "@tanstack/react-router";
import { TodayView } from "@/components/today-view";
import { pageHead } from "@/lib/i18n";
export const Route = createFileRoute("/pl/")({
  head: () => pageHead("pl", "today"),
  component: TodayView,
});
