import { createFileRoute } from "@tanstack/react-router";
import { ContactView } from "@/components/contact-view";
import { pageHead } from "@/lib/i18n";
export const Route = createFileRoute("/no/contact")({
  head: () => pageHead("no", "contact"),
  component: ContactView,
});
