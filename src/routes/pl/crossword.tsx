import { createFileRoute } from "@tanstack/react-router";
import { CrosswordView } from "@/components/crossword-view";
import { pageHead } from "@/lib/i18n";
export const Route = createFileRoute("/pl/crossword")({
  head: () => pageHead("pl", "crossword"),
  component: CrosswordView,
});
