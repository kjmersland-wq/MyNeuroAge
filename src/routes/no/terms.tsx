import { createFileRoute } from "@tanstack/react-router";
import { LegalView } from "@/components/legal-view";
import { pageHead } from "@/lib/i18n";
import { legal } from "@/lib/legal";
export const Route = createFileRoute("/no/terms")({
  head: () => pageHead("no", "terms", legal.no.terms.description),
  component: () => <LegalView page="terms" />,
});
