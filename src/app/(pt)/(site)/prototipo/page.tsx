import type { Metadata } from "next";
import { DataStory } from "@/components/data-story/DataStory";

export const metadata: Metadata = {
  title: "Protótipo",
  robots: { index: false, follow: false },
};

export default function PrototypePage() {
  return <DataStory />;
}
