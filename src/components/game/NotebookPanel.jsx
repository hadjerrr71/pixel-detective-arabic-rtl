import { useEffect, useState } from "react";
import { BookOpen, Network, NotebookPen, X } from "lucide-react";
import DeductionBoard from "./DeductionBoard";
import { MISSIONS } from "@/lib/game/missions";

const TABS = [
  { id: "indices", label: "الأدلة", icon: BookOpen },
  { id: "notes", label: "ملاحظاتي", icon: NotebookPen },
  { id: "tableau", label: "لوحة الأدلة", icon: Network },
];

export default function NotebookPanel({
  tab,
  onTab,
  clues,
  notes,
  onNotes,
  links,
  onLink,
  onUnlink,
  positions,
  onMove,
  onClose,
}) {
  const [draft, setDraft] = useState(notes || "");

  useEffect(() => {
    setDraft(notes || "");
  }, [notes]);

  return (
    <div className="absolute inset-0 z-30 flex justify-start bg-black/70 backdrop-blur-sm">
      <div className="animate-fade flex h-full w-full max-w-xl flex-col border-r border-border/70 bg-[#0a0e16]/95 p-5 sm:p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="label-caps text-primary/80">ملف التحقيق</p>
            <h2 className="mt-1 font-heading text-2xl tracking-wide">دفتر المحقق</h2>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-muted-foreground transition hover:text-foreground" aria-label="إغلاق الدفتر">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 flex gap-1 rounded-xl border border-border/70 bg-black/40 p-1">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTab(item.id)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs transition ${
                  active ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {item.label}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex-1 overflow-y-auto pr-1">
          {tab === "indices" ? (
            clues.length ? (
              <ul className="space-y-3">
                {clues.map((clue) => {
                  const mission = MISSIONS.find((item) => item.id === clue.mission);
                  return (
                    <li key={clue.id} className="rounded-xl border border-border/70 bg-black/40 p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.18em] text-primary/70">
                            {mission ? mission.title : "التحقيق"}
                          </p>
                          <p className="mt-1 font-heading text-sm">{clue.name}</p>
                        </div>
                        {clue.image ? (
                          <img src={clue.image} alt={clue.name} className="h-14 w-14 rounded-lg border border-border/60 object-cover" />
                        ) : null}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{clue.text}</p>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                لا توجد أدلة بعد. اقترب من الأشياء المضيئة واضغط E.
              </p>
            )
          ) : null}

          {tab === "notes" ? (
            <div>
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onBlur={() => onNotes(draft)}
                placeholder="اكتب ملاحظاتك هنا…"
                className="h-64 w-full resize-none rounded-xl border border-border bg-black/40 p-4 text-sm leading-relaxed outline-none transition focus:border-primary/60"
              />
              <p className="mt-2 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                تُحفظ ملاحظاتك تلقائيًا.
              </p>
            </div>
          ) : null}

          {tab === "tableau" ? (
            <DeductionBoard
              clues={clues}
              links={links}
              onLink={onLink}
              onUnlink={onUnlink}
              positions={positions}
              onMove={onMove}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}