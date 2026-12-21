import { useRef, useState } from "react";
import { GripVertical, Link2, Unlink } from "lucide-react";

// لوحة الاستنتاج : on déplace les indices et on les relie entre eux.
export default function DeductionBoard({ clues, links, onLink, onUnlink, positions, onMove }) {
  const [selected, setSelected] = useState(null);
  const containerRef = useRef(null);

  const positionOf = (clue, index) =>
    positions?.[clue.id] || { x: 3 + (index % 3) * 32, y: 5 + Math.floor(index / 3) * 27 };

  const pick = (id) => {
    if (!selected) {
      setSelected(id);
      return;
    }
    if (selected === id) {
      setSelected(null);
      return;
    }
    onLink(selected, id);
    setSelected(null);
  };

  const startDrag = (event, clue) => {
    event.preventDefault();
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const card = event.currentTarget.parentElement.getBoundingClientRect();
    const offsetX = event.clientX - card.left;
    const offsetY = event.clientY - card.top;
    const move = (moveEvent) => {
      const x = ((moveEvent.clientX - rect.left - offsetX) / rect.width) * 100;
      const y = ((moveEvent.clientY - rect.top - offsetY) / rect.height) * 100;
      onMove(clue.id, { x: Math.max(0, Math.min(70, x)), y: Math.max(0, Math.min(72, y)) });
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
  };

  if (!clues.length) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border/70 text-center">
        <Link2 className="h-6 w-6 text-muted-foreground" />
        <p className="mt-3 max-w-xs text-sm text-muted-foreground">
          اجمع دليلين على الأقل لتبدأ بربط الأدلة.
        </p>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        اختر دليلين لربطهما، واسحب المقبض لتحريك الدليل
      </p>
      <div
        ref={containerRef}
        className="relative h-[420px] w-full overflow-hidden rounded-xl border border-border/70 bg-[radial-gradient(circle_at_20%_20%,rgba(216,178,106,0.08),transparent_55%)] sm:h-[480px]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(216,178,106,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(216,178,106,0.07) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      >
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {links.map(([a, b], index) => {
            const clueA = clues.find((clue) => clue.id === a);
            const clueB = clues.find((clue) => clue.id === b);
            if (!clueA || !clueB) return null;
            const posA = positionOf(clueA, clues.indexOf(clueA));
            const posB = positionOf(clueB, clues.indexOf(clueB));
            return (
              <line
                key={`${a}-${b}-${index}`}
                x1={posA.x + 14}
                y1={posA.y + 12}
                x2={posB.x + 14}
                y2={posB.y + 12}
                stroke="rgba(216,178,106,0.75)"
                strokeWidth="0.35"
                strokeDasharray="1.4 1"
              />
            );
          })}
        </svg>

        {clues.map((clue, index) => {
          const pos = positionOf(clue, index);
          const active = selected === clue.id;
          const linked = links.some(([a, b]) => a === clue.id || b === clue.id);
          return (
            <div
              key={clue.id}
              data-card
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              className={`absolute w-[28%] min-w-[132px] rounded-xl border p-2 text-left transition ${
                active ? "border-primary bg-primary/15" : "border-border/70 bg-black/70 hover:border-primary/50"
              }`}
            >
              <div className="flex items-start justify-between gap-1">
                <button onClick={() => pick(clue.id)} className="flex-1 text-right">
                  <p className="text-[10px] font-semibold leading-tight text-foreground">{clue.name}</p>
                  <p className="mt-1 line-clamp-2 text-[9px] leading-snug text-muted-foreground">{clue.text}</p>
                </button>
                <button
                  onPointerDown={(event) => startDrag(event, clue)}
                  className="cursor-grab text-muted-foreground/70 active:cursor-grabbing"
                  aria-label="حرّك الدليل"
                >
                  <GripVertical className="h-3.5 w-3.5" />
                </button>
              </div>
              {linked ? (
                <button
                  onClick={() => onUnlink(clue.id)}
                  className="mt-1 inline-flex items-center gap-1 text-[9px] uppercase tracking-[0.14em] text-primary/80"
                >
                  <Unlink className="h-2.5 w-2.5" /> مرتبط
                </button>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}