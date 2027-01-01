import { createFileRoute } from "@tanstack/react-router";
import { MembershipView } from "@/components/membership-view";
import { pageHead } from "@/lib/i18n";
export const Route = createFileRoute("/pl/membership")({
  head: () => pageHead("pl", "membership"),
  component: MembershipView,
});
