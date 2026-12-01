import PageContent, { metadata as originalMetadata } from "@/components/pages/AboutPage";
import { localizedMetadata } from "@/lib/i18n/metadata";
export const metadata = localizedMetadata(originalMetadata, "/sobre", "en");
export default function Page() { return <PageContent locale="en" />; }
