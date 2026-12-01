import RootShell, { rootMetadata } from "@/components/layout/RootShell";
export { viewport } from "@/components/layout/RootShell";
export const generateMetadata = () => rootMetadata("en");
export default function Layout({ children }: { children: React.ReactNode }) { return <RootShell locale="en">{children}</RootShell>; }
