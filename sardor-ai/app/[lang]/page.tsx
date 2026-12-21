import { notFound } from "next/navigation";
import { getDict, isLang } from "@/lib/i18n";
import { Landing } from "@/components/Landing";

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return <Landing lang={lang} t={getDict(lang)} />;
}
