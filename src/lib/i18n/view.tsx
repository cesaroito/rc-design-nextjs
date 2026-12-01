import { Children, cloneElement, isValidElement, type ReactNode, type ReactElement } from "react";
import { translate, translateData } from "./translate";
import { localizedPath, type Locale } from "./routes";
// Localize presentation text during React rendering, on the server and on client updates.
// This never mutates DOM nodes, URLs of assets, CMS identifiers or user-entered form values.
export function localizeView(node: ReactNode, locale: Locale): ReactNode {
  if (locale === "pt") return node;
  return Children.map(node, child => {
    if (typeof child === "string") return translate(child, locale);
    if (!isValidElement(child)) return child;
    const element = child as ReactElement<Record<string, unknown>>;
    const props = element.props;
    const updates: Record<string, unknown> = {};
    if ("children" in props) updates.children = localizeView(props.children as ReactNode, locale);
    for (const attr of ["alt", "title", "placeholder", "aria-label"]) if (typeof props[attr] === "string") updates[attr] = translate(props[attr], locale);
    if (typeof props.href === "string") updates.href = localizedPath(props.href, locale);
    // Portable Text owns its nested rendering; translate only its structured value.
    if (Array.isArray(props.value)) updates.value = translateData(props.value, locale);
    return cloneElement(element, updates);
  });
}
