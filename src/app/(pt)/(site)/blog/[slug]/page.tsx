import Article, {generateMetadata as metadata, generateStaticParams as staticParams} from "@/components/pages/BlogArticlePage";
type Props = {params: Promise<{slug:string}>};
export const generateStaticParams = () => staticParams("pt");
export const generateMetadata = (props:Props) => metadata({...props,locale:"pt"});
export default function Page(props: Props) { return <Article {...props} locale="pt" />; }
