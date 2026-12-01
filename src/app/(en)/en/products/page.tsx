import PageContent, { metadata as originalMetadata } from "@/components/pages/ProductsPage";
import { localizedMetadata } from "@/lib/i18n/metadata";
export const metadata = localizedMetadata(originalMetadata, "/produtos", "en");
export default function Page() { return <PageContent locale="en" />; }
