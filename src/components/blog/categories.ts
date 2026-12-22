import type { Locale } from "@/lib/i18n/routes";
import { translate } from "@/lib/i18n/translate";

const categoryLabels: Record<string, string> = {
  ia: "Inteligência Artificial",
  dados: "Análise de Dados",
  dev: "Desenvolvimento",
  inovacao: "Inovação",
  cases: "Cases",
  produtos: "Produtos",
};

export const categoryLabelsFor = (locale: Locale) =>
  Object.fromEntries(Object.entries(categoryLabels).map(([category, label]) => [category, translate(label, locale)]));
