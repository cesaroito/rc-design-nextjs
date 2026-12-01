"use client";
import { ThemeToggle } from "@/components/preferences/ThemeToggle";
import { LanguageSwitch } from "@/components/preferences/LanguageSwitch";
import { localizeView } from "@/lib/i18n/view";
import type { LocaleProps } from "@/lib/i18n/routes";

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
const allNavLinks = [
    { href: "/servicos", label: "Serviços" },
    { href: "/projetos", label: "Projetos" },
    { href: "/produtos", label: "Produtos" },
    { href: "/sobre", label: "Sobre" },
    { href: "/blog", label: "Blog" },
];
export function Header({ settings, locale = "pt" }: HeaderProps & LocaleProps) {
    const navLinks = allNavLinks.filter(link => locale !== "en" || link.href !== "/blog");
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const siteTitle = settings?.siteTitle ?? "Rino";
    const logoUrl = settings?.logo?.asset?.url;
    const logoAlt = settings?.logo?.alt ?? siteTitle;
    const ctaHref = "/contato";
    const ctaClass = "inline-flex justify-center rounded-xl bg-[#012C40] px-5 py-3 text-sm font-semibold text-white hover:bg-[#00708C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00708C]";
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
    return localizeView((<header className={cn("sticky top-0 z-50 w-full transition-all duration-300", scrolled
            ? "bg-(--surface)/95 backdrop-blur-sm border-b border-(--line) shadow-sm"
            : "bg-(--surface) border-b border-(--line)")}>
      <div className="container-rc">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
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
            <Link href={ctaHref} className={ctaClass}>Conte seu desafio</Link>
          </div>

          {/* Botão menu mobile */}
          <button className="lg:hidden flex items-center justify-center w-9 h-9 rounded-lg text-(--ink) hover:bg-[rgba(0,112,140,0.08)] transition-colors" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="mobile-navigation" aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}>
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
            <Link href={ctaHref} onClick={() => setMenuOpen(false)} className={`${ctaClass} w-full`}>Conte seu desafio</Link>
          </div>
        </nav>
      </div>
    </header>), locale);
}
