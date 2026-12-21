import type { Dict, Lang } from "@/lib/i18n";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { MobileBar } from "./MobileBar";
import { Hero } from "./sections/Hero";
import { Marquee } from "./sections/Marquee";
import { Services } from "./sections/Services";
import { Work } from "./sections/Work";
import { Consultant } from "./sections/Consultant";
import { Calculator } from "./sections/Calculator";
import { About } from "./sections/About";
import { Process } from "./sections/Process";
import { Tech } from "./sections/Tech";
import { Faq } from "./sections/Faq";
import { Contact } from "./sections/Contact";

/** Section order follows the conversion path: promise → offer → proof → help deciding → trust → action. */
export function Landing({ lang, t }: { lang: Lang; t: Dict }) {
  return (
    <>
      <a href="#services" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-ink">↓</a>
      <Header lang={lang} t={t} />
      <main>
        <Hero t={t} />
        <Marquee items={t.marquee} />
        <Services t={t} lang={lang} />
        <Work t={t} />
        <Consultant t={t} lang={lang} />
        <Calculator t={t} lang={lang} />
        <About t={t} />
        <Process t={t} />
        <Tech t={t} />
        <Faq t={t} />
        <Contact t={t} lang={lang} />
      </main>
      <Footer t={t} />
      <MobileBar t={t} />
    </>
  );
}
