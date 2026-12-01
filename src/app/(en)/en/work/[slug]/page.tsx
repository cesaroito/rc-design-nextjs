import { notFound } from "next/navigation";
import { englishCaseSlugs } from "@/lib/i18n/routes";
import PageContent, { generateMetadata as originalMetadata } from "@/components/pages/ProjectPage";
import { localizedMetadata } from "@/lib/i18n/metadata";
export { generateStaticParams } from "@/components/pages/ProjectPage";
type Props = {params: Promise<{slug:string}>};
export async function generateMetadata(props: Props) { const {slug} = await props.params; return localizedMetadata(await originalMetadata(props), `/projetos/${slug}`, "en"); }
export default async function Page(props: Props) { if (!englishCaseSlugs.includes((await props.params).slug)) notFound(); return <PageContent {...props} locale="en" />; }
