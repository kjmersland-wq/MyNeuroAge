import { createFileRoute } from "@tanstack/react-router";
import { LegalView } from "@/components/legal-view";
import { pageHead } from "@/lib/i18n";
import { legal } from "@/lib/legal";
export const Route = createFileRoute("/no/privacy")({
  head: () => pageHead("no", "privacyPolicy", legal.no.privacyPolicy.description),
  component: () => <LegalView page="privacyPolicy" />,
});
