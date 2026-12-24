"use client";

// The owner's analytics tags, loaded only on the production build.
//
// Shipsite keeps `siteConfig.analyticsTags` current; this component renders
// nothing itself and only appends the vendor's scripts to the document head
// in a useEffect, so no tag ever appears in the server-rendered HTML and the
// preview build stays free of measurement. Every vendor's bootstrap is
// ordinary code here — never a script written as text.

import { useEffect } from "react";
import { siteConfig } from "@/lib/site-config";

function appendScript(src: string, attributes?: Record<string, string>): HTMLScriptElement {
  const el = document.createElement("script");
  el.src = src;
  el.async = true;
  if (attributes) {
    for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
  }
  document.head.appendChild(el);
  return el;
}

export default function AnalyticsTags() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const tags = siteConfig.analyticsTags;
    if (!tags) return;

    // Google Analytics 4
    if (tags.ga4) {
      const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
      w.dataLayer = w.dataLayer || [];
      w.gtag = function () {
        (w.dataLayer as unknown[]).push(arguments);
      };
      w.gtag("js", new Date());
      w.gtag("config", tags.ga4);
      appendScript(`https://www.googletagmanager.com/gtag/js?id=${tags.ga4}`);
    }

    // Microsoft Clarity
    if (tags.clarity) {
      const w = window as unknown as { clarity?: ((...args: unknown[]) => void) & { q?: unknown[] } };
      w.clarity = w.clarity || function () {
        const fn = w.clarity as ((...args: unknown[]) => void) & { q?: unknown[] };
        (fn.q = fn.q || []).push(arguments);
      };
      appendScript(`https://www.clarity.ms/tag/${tags.clarity}`);
    }

    // Google Tag Manager
    if (tags.gtm) {
      const w = window as unknown as { dataLayer?: Array<Record<string, unknown>> };
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      appendScript(`https://www.googletagmanager.com/gtm.js?id=${tags.gtm}`);
    }

    // Cloudflare Web Analytics
    if (tags.cloudflare) {
      appendScript("https://static.cloudflareinsights.com/beacon.min.js", {
        "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
      });
    }

    // Plausible
    if (tags.plausible?.domain && tags.plausible.src) {
      const src = tags.plausible.src;
      try {
        const url = new URL(src);
        if (url.protocol !== "https:") return;
      } catch {
        return;
      }
      appendScript(src, { "data-domain": tags.plausible.domain });
    }
  }, []);

  return null;
}
