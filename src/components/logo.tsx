// Original JamWendy Burgers mark: a stacked burger on a gold sun inside a red ring (green lettuce for Jamaica).
// Same artwork as src/app/icon.svg (the browser-tab icon).
export default function Logo({ className = "size-10", title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <circle cx="32" cy="32" r="32" fill="#e2203d" />
      <circle cx="32" cy="32" r="26" fill="#ffc82c" />
      <path d="M14 30c0-9 8-15 18-15s18 6 18 15z" fill="#e8892b" />
      <g fill="#fff7ef">
        <ellipse cx="25" cy="21" rx="1.6" ry="1" /><ellipse cx="32" cy="19" rx="1.6" ry="1" />
        <ellipse cx="39" cy="21" rx="1.6" ry="1" /><ellipse cx="28.5" cy="25" rx="1.6" ry="1" /><ellipse cx="35.5" cy="25" rx="1.6" ry="1" />
      </g>
      <path d="M13 31h38l-3 3.2-3.2-2.2-3.2 2.2-3.2-2.2-3.2 2.2-3.2-2.2-3.2 2.2-3.2-2.2-3.2 2.2-3.2-2.2-3.2 2.2z" fill="#1f9d55" />
      <rect x="13" y="34.5" width="38" height="6" rx="3" fill="#3b1f12" />
      <rect x="15" y="42" width="34" height="6" rx="3" fill="#e8892b" />
    </svg>
  );
}
