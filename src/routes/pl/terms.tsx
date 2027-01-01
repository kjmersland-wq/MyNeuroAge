import { createFileRoute } from "@tanstack/react-router";
import { LegalView } from "@/components/legal-view";
import { pageHead } from "@/lib/i18n";
import { legal } from "@/lib/legal";
export const Route = createFileRoute("/pl/terms")({
  head: () => pageHead("pl", "terms", legal.pl.terms.description),
  component: () => <LegalView page="terms" />,
});
