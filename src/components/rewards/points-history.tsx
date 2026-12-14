import type { LedgerRow } from "@/lib/types";
import { Card } from "../ui/basic";

export default function PointsHistory({ history }: { history: LedgerRow[] }) {
  return (
    <Card className="p-5" data-tour="points-history">
      <h2 className="font-display text-xl font-bold">Points history</h2>
      {history.length === 0 ? (
        <p className="mt-2 text-sm text-ink/60">No points yet. Order or spin to start earning!</p>
      ) : (
        <ul className="mt-3 divide-y divide-black/5">
          {history.map((h) => (
            <li key={h.id} className="flex items-center justify-between py-2 text-sm">
              <span>
                {h.reason ?? "Points"}
                <span className="block text-xs text-ink/50">{new Date(h.created_at).toLocaleDateString("en-JM", { timeZone: "America/Jamaica" })}</span>
              </span>
              <span className={`font-bold ${h.delta >= 0 ? "text-green-700" : "text-brand"}`}>
                {h.delta >= 0 ? "+" : ""}{h.delta}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
