import { ArrowUp } from "lucide-react";
import { links, site } from "@/config/site";
import type { Dict } from "@/lib/i18n";
import { InstagramIcon, Logo, TelegramIcon } from "./ui/BrandIcons";

export function Footer({ t }: { t: Dict }) {
  return (
    <footer className="border-t border-line pb-28 pt-14 md:pb-14">
      <div className="container-x">
        <p aria-hidden className="display select-none text-[clamp(2.6rem,11.6vw,10.5rem)] leading-[0.8] text-white/[0.04]">SARDOR.AI</p>
        <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <Logo />
            <p className="mt-3 max-w-sm text-sm text-muted">{t.footer.tagline}</p>
          </div>
          <div className="flex items-center gap-2">
            <a href={links.telegram} target="_blank" rel="noopener" aria-label="Telegram" data-track="footer" className="grid size-11 place-items-center rounded-full border border-line-strong hover:border-accent hover:text-accent"><TelegramIcon className="size-5" /></a>
            <a href={links.instagram} target="_blank" rel="noopener" aria-label="Instagram" data-track="footer" className="grid size-11 place-items-center rounded-full border border-line-strong hover:border-accent hover:text-accent"><InstagramIcon className="size-5" /></a>
            <a href="#top" aria-label={t.footer.top} className="grid size-11 place-items-center rounded-full bg-white text-ink hover:bg-accent"><ArrowUp className="size-5" /></a>
          </div>
        </div>
        <div className="hairline mt-10" />
        <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.12em] text-dim">© {new Date().getFullYear()} {site.name}. {t.footer.rights}</p>
      </div>
    </footer>
  );
}
