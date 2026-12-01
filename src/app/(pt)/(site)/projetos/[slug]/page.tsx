import Content from "@/components/pages/ProjectPage";
export { generateMetadata, generateStaticParams } from "@/components/pages/ProjectPage";
export default function Page(props: {params: Promise<{slug:string}>}) { return <Content {...props} />; }
