// Text wordmark only. Drop the real logo in public/brand/logo.svg to replace it.
export default function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className="font-display leading-none">
      <span className={`text-2xl font-extrabold italic ${light ? "text-white" : "text-brand"}`}>Wendy&apos;s</span>
      <span className={`ml-1 text-xs font-bold uppercase tracking-widest ${light ? "text-white/80" : "text-ink/60"}`}>Jamaica</span>
    </span>
  );
}
