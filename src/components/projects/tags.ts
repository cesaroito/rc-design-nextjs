import type { Locale } from "@/lib/i18n/routes";
import { translate } from "@/lib/i18n/translate";

const tagLabels: Record<string, string> = {
  "analise-dados": "Análise de dados",
  ia: "IA",
  painel: "Painel",
  games: "Games",
  whatsapp: "WhatsApp",
  gov: "Gov",
  b2b: "B2B",
  saas: "SaaS",
};

export const tagLabelsFor = (locale: Locale) =>
  Object.fromEntries(Object.entries(tagLabels).map(([tag, label]) => [tag, translate(label, locale)]));
