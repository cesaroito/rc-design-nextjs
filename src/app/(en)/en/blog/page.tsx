import BlogPage, {metadata as base} from "@/components/pages/BlogIndexPage";
import {localizedMetadata} from "@/lib/i18n/metadata";
export const metadata = localizedMetadata(base,"/blog","en");
export default function Page() {return <BlogPage locale="en" />;}
