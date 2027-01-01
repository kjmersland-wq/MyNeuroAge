import { locales, routes, type Language, type View } from "./i18n";
import { SITE_URL } from "./share-images";

export function sharePayload(lang: Language, view: View) {
  // Only fixed public paths and generic copy. Never accept local progress or query strings.
  return {
    title: "MyNeuroAge",
    text: locales[lang].share.text,
    url: `${SITE_URL}${routes[lang][view]}`,
  };
}

export function shareLinks(lang: Language, view: View) {
  const { text, url } = sharePayload(lang, view);
  const full = `${text}\n${url}`;
  return [
    {
      brand: "whatsapp" as const,
      name: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(full)}`,
    },
    {
      brand: "facebook" as const,
      name: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    },
    {
      brand: "telegram" as const,
      name: "Telegram",
      href: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
    },
    {
      brand: "x" as const,
      name: "X",
      href: `https://x.com/intent/post?text=${encodeURIComponent(locales[lang].share.short)}&url=${encodeURIComponent(url)}`,
    },
    {
      brand: "linkedin" as const,
      name: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    },
  ];
}

export function emailShareLink(lang: Language, view: View) {
  const { text, url } = sharePayload(lang, view);
  return `mailto:?subject=${encodeURIComponent(locales[lang].share.ogTitle)}&body=${encodeURIComponent(`${text}\n\n${url}`)}`;
}
