import Image from "next/image";

// Logo (public/brand/logo.png, supplied by the team) + text wordmark.
export default function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2 font-display leading-none">
      <Image src="/brand/logo.png" alt="" width={44} height={41} priority className={`size-10 object-contain ${light ? "rounded-full bg-white p-0.5" : ""}`} />
      <span>
        <span className={`block text-2xl font-extrabold italic ${light ? "text-white" : "text-brand"}`}>Wendy&apos;s</span>
        <span className={`block text-[10px] font-bold uppercase tracking-[0.3em] ${light ? "text-white/80" : "text-ink/60"}`}>Jamaica</span>
      </span>
    </span>
  );
}
