import Article, {generateMetadata as metadata} from "@/components/pages/BlogArticlePage";
type Props = {params: Promise<{slug:string}>};
export const dynamic = "force-dynamic";
export const generateMetadata = (props:Props) => metadata({...props,locale:"en"});
export default function Page(props: Props) { return <Article {...props} locale="en" />; }
