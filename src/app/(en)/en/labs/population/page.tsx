import PageContent, { metadata as originalMetadata } from "@/components/pages/PopulationPage";
import { localizedMetadata } from "@/lib/i18n/metadata";
export const metadata = localizedMetadata(originalMetadata, "/labs/populacao", "en");
export default function Page() { return <PageContent locale="en" />; }
