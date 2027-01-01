import { createFileRoute } from "@tanstack/react-router";
import { MethodView } from "@/components/method-view";
import { pageHead } from "@/lib/i18n";
export const Route = createFileRoute("/pl/method")({
  head: () => pageHead("pl", "method"),
  component: MethodView,
});
