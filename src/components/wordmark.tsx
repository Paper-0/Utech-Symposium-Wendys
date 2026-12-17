import Logo from "./logo";

// Original Wellburger mark + text wordmark (fictional brand for the student concept).
export default function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2 font-display leading-none">
      <Logo className={`size-10 ${light ? "rounded-full ring-2 ring-white" : ""}`} />
      <span>
        <span className={`block text-2xl font-extrabold italic ${light ? "text-white" : "text-brand"}`}>Well<span className={light ? "text-accent" : "text-ink"}>burger</span></span>
      </span>
    </span>
  );
}
