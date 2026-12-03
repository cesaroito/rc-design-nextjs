import Article, {generateMetadata as metadata, generateStaticParams as staticParams} from "@/components/pages/BlogArticlePage";
type Props = {params: Promise<{slug:string}>};
export const generateStaticParams = () => staticParams("en");
export const generateMetadata = (props:Props) => metadata({...props,locale:"en"});
export default function Page(props: Props) { return <Article {...props} locale="en" />; }
