import { LegalPage } from "@/components/legal/LegalPage";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({
  title: "Termos de Uso",
  description: "Condições de uso do site institucional da Rino, canais de contato e informações sobre serviços e produtos.",
  path: "/termos",
});

export default function Page() {
  return <LegalPage document="termos" title="Termos de Uso" />;
}
