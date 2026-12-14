import Logo from "./logo";

// Original JamWendy Burgers mark + text wordmark (fictional brand for the student concept).
export default function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2 font-display leading-none">
      <Logo className={`size-10 ${light ? "rounded-full ring-2 ring-white" : ""}`} />
      <span>
        <span className={`block text-2xl font-extrabold italic ${light ? "text-white" : "text-brand"}`}>JamWendy</span>
        <span className={`block text-[10px] font-bold uppercase tracking-[0.3em] ${light ? "text-white/80" : "text-ink/60"}`}>Burgers</span>
      </span>
    </span>
  );
}
