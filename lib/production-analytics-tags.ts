"use client";

import { useEffect } from "react";
import measurementMode from "./shipsite-measure-mode";

const analyticsTags = {
  clarity: "zyuvrhsxzy",
  plausible: {
    src: "https://plausible.shipsolo.io/js/script.js",
    domain: "coatofarmsmaker.online",
  },
} as const;

function addScript(src: string, attributes: Record<string, string>): void {
  if (document.querySelector(`script[src="${CSS.escape(src)}"]`)) return;
  const script = document.createElement("script");
  script.src = src;
  script.async = true;
  for (const [name, value] of Object.entries(attributes)) script.setAttribute(name, value);
  document.head.appendChild(script);
}

export function ProductionAnalyticsTags(): null {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    if (measurementMode === "none") return;
    if (measurementMode === "session" && window.__shipsiteConsent !== true) return;

    if (!window.clarity) {
      addScript(`https://www.clarity.ms/tag/${analyticsTags.clarity}`, {});
    }
    if (!window.plausible) {
      addScript(analyticsTags.plausible.src, {
        "data-domain": analyticsTags.plausible.domain,
      });
    }
  }, []);

  return null;
}

declare global {
  interface Window {
    clarity?: (...args: unknown[]) => void;
    plausible?: (...args: unknown[]) => void;
    __shipsiteConsent?: boolean;
  }
}
