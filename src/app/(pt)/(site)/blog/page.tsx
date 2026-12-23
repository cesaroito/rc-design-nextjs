import BlogPage from "@/components/pages/BlogIndexPage";
export { metadata } from "@/components/pages/BlogIndexPage";
export const dynamic = "force-dynamic";
export default function Page() { return <BlogPage locale="pt" />; }
