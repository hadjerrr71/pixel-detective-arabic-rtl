import { useEffect, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { DIFFICULTIES } from "@/lib/game/save";

// Choix du nom du détective et du niveau de difficulté (utile en atelier).
export default function NewGameModal({ open, onClose, onStart }) {
  const [name, setName] = useState("");
  const [difficulty, setDifficulty] = useState("normal");

  useEffect(() => {
    if (open) setName("");
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="panel animate-rise relative w-full max-w-lg p-7 sm:p-9">
        <button onClick={onClose} className="absolute right-5 top-5 text-muted-foreground transition hover:text-foreground" aria-label="إغلاق">
          <X className="h-5 w-5" />
        </button>

        <p className="label-caps text-primary/80">تحقيق جديد</p>
        <h2 className="mt-2 font-heading text-3xl tracking-wide">افتح ملفك</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          سيظهر اسمك في دفتر الأدلة، وسيُحفظ تقدمك على هذا الجهاز.
        </p>

        <label className="mt-6 block text-xs uppercase tracking-[0.2em] text-muted-foreground" htmlFor="detective-name">
          اسم المحقق
        </label>
        <input
          id="detective-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="مثال: ساشا"
          maxLength={22}
          className="mt-2 w-full rounded-xl border border-border bg-black/40 px-4 py-3 text-base outline-none transition focus:border-primary/70"
        />

        <p className="mt-6 text-xs uppercase tracking-[0.2em] text-muted-foreground">المستوى</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {DIFFICULTIES.map((option) => (
            <button
              key={option.id}
              onClick={() => setDifficulty(option.id)}
              className={`rounded-xl border p-3 text-right transition ${
                difficulty === option.id
                  ? "border-primary/70 bg-primary/10"
                  : "border-border bg-black/30 hover:border-primary/40"
              }`}
            >
              <span className="block font-heading text-sm tracking-wide">{option.label}</span>
              <span className="mt-1 block text-[11px] leading-snug text-muted-foreground">{option.hint}</span>
            </button>
          ))}
        </div>

        <button onClick={() => onStart(name.trim() || "المحقق", difficulty)} className="btn-gold mt-7 w-full">
          ادخل المكتب <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}