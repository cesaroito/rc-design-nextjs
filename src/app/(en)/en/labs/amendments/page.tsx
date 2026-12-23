import PageContent, { metadata as originalMetadata } from "@/components/pages/AmendmentsPage";
import { localizedMetadata } from "@/lib/i18n/metadata";
export const metadata = localizedMetadata(originalMetadata, "/labs/emendas", "en");
export default function Page() { return <PageContent locale="en" />; }
