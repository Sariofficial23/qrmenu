"use client";
import { useEffect, useState } from "react";
import { Phone } from "lucide-react";
import { links } from "@/config/site";
import type { Dict } from "@/lib/i18n";
import { TelegramIcon } from "./ui/BrandIcons";

/** Sticky bottom action bar on phones: appears after the hero, hides near the contact form. */
export function MobileBar({ t }: { t: Dict }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => {
      const contact = document.getElementById("contact");
      const nearForm = contact ? contact.getBoundingClientRect().top < window.innerHeight * 0.6 : false;
      setShow(window.scrollY > window.innerHeight * 0.7 && !nearForm);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/85 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl transition-transform duration-500 md:hidden ${show ? "translate-y-0" : "translate-y-full"}`}
      aria-hidden={!show}
    >
      <div className="flex gap-2">
        <a href={links.tel} aria-label={t.mobileBar.call} tabIndex={show ? 0 : -1} data-track="mobile_bar" className="grid size-12 shrink-0 place-items-center rounded-full border border-line-strong"><Phone className="size-5" /></a>
        <a href={links.telegram} target="_blank" rel="noopener" aria-label={t.mobileBar.telegram} tabIndex={show ? 0 : -1} data-track="mobile_bar" className="grid size-12 shrink-0 place-items-center rounded-full border border-line-strong text-[#2AABEE]"><TelegramIcon className="size-5" /></a>
        <a href="#contact" tabIndex={show ? 0 : -1} className="btn btn-primary h-12 flex-1 text-[15px]">{t.mobileBar.consult}</a>
      </div>
    </div>
  );
}
