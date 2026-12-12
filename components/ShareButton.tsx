"use client";

import { useState } from "react";
import { Check, Share } from "lucide-react";

/** Native share sheet on phones; copies the link elsewhere. */
export function ShareButton({ title, text, className = "" }: { title: string; text?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const onClick = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title, text, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {}
  };
  return (
    <button type="button" onClick={onClick} className={`inline-flex items-center gap-1.5 text-accent hover:underline ${className}`}>
      {copied ? <Check className="size-3.5" strokeWidth={2} /> : <Share className="size-3.5" strokeWidth={1.8} />}
      {copied ? "Link copied" : "Share"}
    </button>
  );
}
