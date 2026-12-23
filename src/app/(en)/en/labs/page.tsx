import PageContent, { metadata as originalMetadata } from "@/components/pages/LabsPage";
import { localizedMetadata } from "@/lib/i18n/metadata";
export const metadata = localizedMetadata(originalMetadata, "/labs", "en");
export default function Page() { return <PageContent locale="en" />; }
