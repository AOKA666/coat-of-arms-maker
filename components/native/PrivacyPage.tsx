import LegalPage from "./LegalPage";
import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent } from "@/lib/content";

export default function PrivacyPage(props: { route: Route; content: PageContent; config: SiteConfig }) {
  return <LegalPage {...props} />;
}
