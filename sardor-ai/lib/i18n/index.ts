import { uz, type Dict } from "./uz";
import { ru } from "./ru";
import { en } from "./en";

export const langs = ["uz", "ru", "en"] as const;
export type Lang = (typeof langs)[number];
export const defaultLang: Lang = "uz";
export const isLang = (v: unknown): v is Lang => typeof v === "string" && (langs as readonly string[]).includes(v);

const dicts: Record<Lang, Dict> = { uz, ru, en };
export const getDict = (lang: Lang): Dict => dicts[lang];
export const pathFor = (lang: Lang) => (lang === defaultLang ? "/" : `/${lang}`);
export const htmlLang: Record<Lang, string> = { uz: "uz", ru: "ru", en: "en" };
export const ogLocale: Record<Lang, string> = { uz: "uz_UZ", ru: "ru_RU", en: "en_US" };
export const LANG_COOKIE = "lang";
export type { Dict };
