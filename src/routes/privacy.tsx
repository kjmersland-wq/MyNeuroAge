import { createFileRoute } from "@tanstack/react-router";
import { LegalView } from "@/components/legal-view";
import { pageHead } from "@/lib/i18n";
import { legal } from "@/lib/legal";
export const Route = createFileRoute("/privacy")({
  head: () => pageHead("en", "privacyPolicy", legal.en.privacyPolicy.description),
  component: () => <LegalView page="privacyPolicy" />,
});
