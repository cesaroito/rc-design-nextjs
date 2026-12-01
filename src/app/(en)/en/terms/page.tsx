import PageContent, { metadata as originalMetadata } from "@/components/pages/TermsPage";
import { localizedMetadata } from "@/lib/i18n/metadata";
export const metadata = localizedMetadata(originalMetadata, "/termos", "en");
export default function Page() { return <PageContent locale="en" />; }
