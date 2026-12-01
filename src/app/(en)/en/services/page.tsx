import PageContent, { metadata as originalMetadata } from "@/components/pages/ServicesPage";
import { localizedMetadata } from "@/lib/i18n/metadata";
export const metadata = localizedMetadata(originalMetadata, "/servicos", "en");
export default function Page() { return <PageContent locale="en" />; }
