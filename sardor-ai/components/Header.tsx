"use client";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { links } from "@/config/site";
import type { Dict, Lang } from "@/lib/i18n";
import { LANG_COOKIE, langs, pathFor } from "@/lib/i18n";
import { InstagramIcon, Logo, TelegramIcon } from "./ui/BrandIcons";

const NAV = [
  ["services", "#services"],
  ["work", "#work"],
  ["calculator", "#calculator"],
  ["about", "#about"],
  ["faq", "#faq"],
  ["contact", "#contact"],
] as const;

function rememberLang(l: Lang) {
  document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
  try { localStorage.setItem(LANG_COOKIE, l); } catch { /* ignore */ }
}

export function LangSwitch({ lang, label }: { lang: Lang; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex rounded-full border border-line-strong p-0.5 font-mono text-[11px]">
      {langs.map((l) => (
        <a
          key={l}
          href={pathFor(l)}
          hrefLang={l}
          lang={l}
          aria-current={l === lang ? "true" : undefined}
          onClick={() => rememberLang(l)}
          className={`rounded-full px-2.5 py-1.5 uppercase tracking-wider transition-colors ${l === lang ? "bg-white text-ink" : "text-muted hover:text-white"}`}
        >
          {l}
        </a>
      ))}
    </div>
  );
}

export function Header({ lang, t }: { lang: Lang; t: Dict }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? "border-b border-line bg-ink/75 backdrop-blur-xl" : "border-b border-transparent"}`}>
      <div className="container-x flex h-16 items-center justify-between gap-6 md:h-[72px]">
        <a href="#top" aria-label="SARDOR.AI" className="shrink-0">
          <Logo />
        </a>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV.map(([k, href], i) => (
            <a key={k} href={href} className="group rounded-full px-3 py-2 text-[13px] font-semibold text-muted transition-colors hover:text-white">
              {t.nav[k]}
              <sup className="ml-0.5 font-mono text-[9px] text-dim group-hover:text-accent">0{i + 1}</sup>
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:block">
            <LangSwitch lang={lang} label={t.nav.language} />
          </div>
          <a href="#contact" className="btn btn-primary hidden h-10 px-5 text-[13px] md:inline-flex" data-track="header">
            {t.nav.cta} <ArrowUpRight className="size-4" />
          </a>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full border border-line-strong lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.nav.close : t.nav.menu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-ink/97 backdrop-blur-xl lg:hidden"
      >
        <div className="container-x flex min-h-full flex-col pb-10 pt-6">
          <nav aria-label="Mobile" className="flex flex-col">
            {NAV.map(([k, href], i) => (
              <a key={k} href={href} onClick={() => setOpen(false)} className="flex items-baseline justify-between border-b border-line py-4">
                <span className="display text-2xl">{t.nav[k]}</span>
                <span className="font-mono text-xs text-dim">0{i + 1}</span>
              </a>
            ))}
          </nav>
          <div className="mt-8 flex items-center justify-between">
            <LangSwitch lang={lang} label={t.nav.language} />
            <div className="flex gap-2">
              <a href={links.telegram} target="_blank" rel="noopener" aria-label="Telegram" data-track="menu" className="grid size-11 place-items-center rounded-full border border-line-strong">
                <TelegramIcon className="size-5" />
              </a>
              <a href={links.instagram} target="_blank" rel="noopener" aria-label="Instagram" data-track="menu" className="grid size-11 place-items-center rounded-full border border-line-strong">
                <InstagramIcon className="size-5" />
              </a>
            </div>
          </div>
          <a href="#contact" onClick={() => setOpen(false)} className="btn btn-primary mt-8 w-full">
            {t.hero.ctaPrimary} <ArrowUpRight className="size-4" />
          </a>
        </div>
      </div>
    </header>
  );
}
