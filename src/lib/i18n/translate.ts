import english from "./en.json";
import type { Locale } from "./routes";
const dictionary: Record<string, string> = english;
export function translate(text: string, locale: Locale = "pt"): string {
  if (locale !== "en") return text;
  const normalized = text.replace(/\s+/g, " ").trim();
  const translated = dictionary[normalized];
  if (translated !== undefined) return (text.match(/^\s+/)?.[0] ?? "") + translated + (text.match(/\s+$/)?.[0] ?? "");
  if (text.startsWith("Ampliar captura ")) return text.replace("Ampliar captura", "Enlarge image").replace(" de ", " from ").replace("(abre em nova aba)", "(opens in a new tab)");
  if (text.startsWith("Ampliar ")) return "Enlarge " + translate(text.slice(8).replace(" (nova aba)", ""), locale) + " (opens in a new tab)";
  if (text.startsWith("Captura ")) return text.replace("Captura", "Image").replace(" de ", " from ");
  if (text.startsWith("Tela do projeto ")) return "Project screen: " + text.slice(16);
  if (text.startsWith("Imagem de ")) return "Image of " + text.slice(10);
  if (/^ em "/.test(text)) return text.replace(' em "', ' in "');
  return text;
}
export function translateData<T>(value: T, locale: Locale): T {
  if (typeof value === "string") return translate(value, locale) as T;
  if (Array.isArray(value)) return value.map(v => translateData(v, locale)) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k,v]) => [k, k.startsWith("_") || ["href", "url", "current"].includes(k) ? v : translateData(v, locale)])) as T;
  return value;
}
