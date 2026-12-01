import PageContent, { metadata as originalMetadata } from "@/components/pages/HomePage";
import { localizedMetadata } from "@/lib/i18n/metadata";
export const metadata = localizedMetadata(originalMetadata, "/", "en");
export default function Page() { return <PageContent locale="en" />; }
