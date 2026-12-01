import PageContent, { metadata as originalMetadata } from "@/components/pages/PrivacyPage";
import { localizedMetadata } from "@/lib/i18n/metadata";
export const metadata = localizedMetadata(originalMetadata, "/privacidade", "en");
export default function Page() { return <PageContent locale="en" />; }
