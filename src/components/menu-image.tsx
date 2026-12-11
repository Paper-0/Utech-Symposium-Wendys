"use client";
import { useEffect, useRef, useState } from "react";
import { UtensilsCrossed } from "lucide-react";

// Loads /menu/<slug>.jpg; falls back to a styled placeholder if missing.
export default function MenuImage({ slug, name, className = "" }: { slug: string; name: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true); // errored before hydration
  }, []);

  if (failed)
    return (
      <div className={`flex flex-col items-center justify-center gap-1 bg-gradient-to-br from-brand to-brand-dark text-white ${className}`}>
        <UtensilsCrossed className="size-8 opacity-80" />
        <span className="px-3 text-center font-display text-sm font-bold leading-tight">{name}</span>
      </div>
    );
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={`/menu/${slug}.jpg`} alt={name} onError={() => setFailed(true)} className={`object-cover ${className}`} />;
}
