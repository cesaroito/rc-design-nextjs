"use client";
import { ThemeToggle } from "@/components/preferences/ThemeToggle";
import { LanguageSwitch } from "@/components/preferences/LanguageSwitch";
import { localizedPath, type LocaleProps } from "@/lib/i18n/routes";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { NavLink } from "./NavLink";
import { cn } from "@/lib/utils";
interface SiteSettings {
    siteTitle?: string;
    logoDark?: { asset: {url:string}; alt?: string };
    logo?: {
        asset: {
            url: string;
        };
        alt?: string;
    };
    contact?: {
        whatsapp?: string;
        whatsappMessage?: string;
    };
}
interface HeaderProps {
    settings?: SiteSettings | null;
}
const navPaths = ["/servicos", "/projetos", "/produtos", "/labs", "/sobre", "/blog"];
// Textos próprios: o dicionário completo de traduções pesaria em todas as páginas.
const headerCopy = {
    pt: { nav: ["Serviços", "Projetos", "Produtos", "Labs", "Sobre", "Blog"], cta: "Conte seu desafio", open: "Abrir menu", close: "Fechar menu" },
    en: { nav: ["Services", "Work", "Products", "Labs", "About", "Blog"], cta: "Tell us your challenge", open: "Open menu", close: "Close menu" },
};
export function Header({ settings, locale = "pt" }: HeaderProps & LocaleProps) {
    const copy = headerCopy[locale];
    const navLinks = navPaths.map((path, index) => ({ href: localizedPath(path, locale), label: copy.nav[index] }));
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const siteTitle = settings?.siteTitle ?? "Rino";
    const logoUrl = settings?.logo?.asset?.url;
    const logoAlt = settings?.logo?.alt ?? siteTitle;
    const ctaHref = localizedPath("/contato", locale);
    const ctaClass = "inline-flex justify-center rounded-xl bg-[#00708C] px-5 py-3 text-sm font-semibold text-white hover:bg-[#005a70] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00708C]";
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);
    useEffect(() => {
        const onResize = () => {
            if (window.innerWidth >= 1024)
                setMenuOpen(false);
        };
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, []);
    return (<header className={cn("sticky top-0 z-50 w-full transition-all duration-300", scrolled
            ? "bg-(--page-bg)/90 backdrop-blur-sm border-b border-(--line)"
            : "bg-(--page-bg) border-b border-(--line)")}>
      <div className="container-rc">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href={localizedPath("/", locale)} className="flex items-center gap-2 group">
            {logoUrl ? (<><Image src={logoUrl} alt={logoAlt} width={120} height={32} className="theme-logo-light h-8 w-auto object-contain group-hover:opacity-80 transition-opacity"/><Image src={settings?.logoDark?.asset?.url || logoUrl} alt={logoAlt} width={120} height={32} className="theme-logo-dark h-8 w-auto object-contain"/></>) : (<>
                <div className="w-8 h-8 rounded-lg bg-linear-to-br from-[#00708C] to-[#012C40] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform duration-200">
                  <span className="text-white font-bold text-xs font-(family-name:--font-plus-jakarta)">
                    R
                  </span>
                </div>
                <span className="font-semibold text-(--ink) font-(family-name:--font-plus-jakarta) hidden sm:block">
                  {siteTitle}
                </span>
              </>)}
          </Link>

          {/* Navegação desktop */}
          <nav className="hidden lg:flex items-center gap-5">
            {navLinks.map((link) => (<NavLink key={link.href} href={link.href}>
                {link.label}
              </NavLink>))}
          </nav>

          <div className="ml-auto mr-3 flex items-center gap-2 lg:ml-4"><LanguageSwitch locale={locale}/><ThemeToggle locale={locale}/></div>
          {/* CTA desktop */}
          <div className="hidden lg:flex items-center gap-3">
            <Link href={ctaHref} className={ctaClass}>{copy.cta}</Link>
          </div>

          {/* Botão menu mobile */}
          <button className="lg:hidden flex items-center justify-center w-9 h-9 rounded-lg text-(--ink) hover:bg-[rgba(0,112,140,0.08)] transition-colors" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="mobile-navigation" aria-label={menuOpen ? copy.close : copy.open}>
            {menuOpen ? (<X className="w-5 h-5"/>) : (<Menu className="w-5 h-5"/>)}
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      <div id="mobile-navigation" hidden={!menuOpen} className="lg:hidden border-t border-[#00708C]/10">
        <nav className="container-rc py-4 flex flex-col gap-1">
          {navLinks.map((link) => (<NavLink key={link.href} href={link.href} onClick={() => setMenuOpen(false)} className="py-3 border-b border-(--line) last:border-0">
              {link.label}
            </NavLink>))}
          <div className="pt-3">
            <Link href={ctaHref} onClick={() => setMenuOpen(false)} className={`${ctaClass} w-full`}>{copy.cta}</Link>
          </div>
        </nav>
      </div>
    </header>);
}
