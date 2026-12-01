import RootShell, { rootMetadata } from "@/components/layout/RootShell";
export { viewport } from "@/components/layout/RootShell";
export const generateMetadata = () => rootMetadata("pt");
export default function Layout({ children }: { children: React.ReactNode }) { return <RootShell locale="pt">{children}</RootShell>; }
