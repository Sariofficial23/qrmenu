"use client";
import Script from "next/script";
import { useEffect } from "react";
import { analytics, site } from "@/config/site";
import { captureUtm, track } from "@/lib/track";

/**
 * GA4 + Meta Pixel, loaded lazily (afterInteractive) and only when their IDs are set in env.
 * Also records UTM params and tracks clicks on Telegram / phone / Instagram links site-wide.
 */
export function Analytics() {
  const { gaId, metaPixelId } = analytics;

  useEffect(() => {
    captureUtm();
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute("href") || "";
      const where = a.dataset.track || "link";
      if (href.startsWith("tel:")) track("Contact", { method: "phone", where });
      else if (href.includes("t.me/")) track("Contact", { method: href.includes(site.telegram) ? "telegram" : "telegram_bot", where });
      else if (href.includes("instagram.com")) track("Contact", { method: "instagram", where });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return (
    <>
      {gaId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config',${JSON.stringify(gaId)});`}
          </Script>
        </>
      )}
      {metaPixelId && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(metaPixelId)});fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
