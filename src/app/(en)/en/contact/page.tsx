import PageContent, { metadata as originalMetadata } from "@/components/pages/ContactPage";
import { localizedMetadata } from "@/lib/i18n/metadata";
export const metadata = localizedMetadata(originalMetadata, "/contato", "en");
export default function Page() { return <PageContent locale="en" />; }
