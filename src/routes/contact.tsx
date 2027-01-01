import { createFileRoute } from "@tanstack/react-router";
import { ContactView } from "@/components/contact-view";
import { pageHead } from "@/lib/i18n";
export const Route = createFileRoute("/contact")({
  head: () => pageHead("en", "contact"),
  component: ContactView,
});
