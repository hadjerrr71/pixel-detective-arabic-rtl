import { useState } from "react";
import { Check, ScanSearch, X } from "lucide-react";

// Station d'amélioration d'image : on augmente la netteté de la photo
// fournie par la police jusqu'à pouvoir lire la plaque.
export default function PlatePuzzle({ puzzle, onSolve, onFail }) {
  const [sharpness, setSharpness] = useState(0);
  const [value, setValue] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [locked, setLocked] = useState(false);

  const normalize = (text) => text.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const readable = sharpness >= 85;
  const blur = Math.max(0, (100 - sharpness) / 12);

  const verify = () => {
    if (locked) return;
    if (!readable) {
      setFeedback({ ok: false, text: "الصورة ما زالت ضبابية." });
      return;
    }
    if (!value.trim()) {
      setFeedback({ ok: false, text: "اكتب رقم اللوحة." });
      return;
    }
    if (normalize(value) !== normalize(puzzle.plate)) {
      setFeedback({ ok: false, text: "هذا الرقم غير موجود في السجل." });
      onFail();
      return;
    }
    setFeedback({ ok: true, text: "تم التعرف على السيارة!" });
    setLocked(true);
    setTimeout(onSolve, 800);
  };

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-xl border border-border/70 bg-black">
        <img
          src={puzzle.image}
          alt="صورة مراقبة السيارة الهاربة"
          className="h-52 w-full object-cover transition-[filter] duration-150 sm:h-64"
          style={{
            filter: `blur(${blur}px) brightness(${0.6 + sharpness / 250}) contrast(${1 + sharpness / 130}) saturate(${0.65 + sharpness / 220})`,
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_30%,rgba(0,0,0,0.7)_100%)]" />
        <p className="absolute inset-x-0 bottom-2 text-center text-[10px] uppercase tracking-[0.2em] text-white/70">
          كاميرا المراقبة · المنطقة ٤
        </p>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          <label htmlFor="plate-sharpness">وضوح الصورة</label>
          <span className={readable ? "text-primary" : ""}>{sharpness}%</span>
        </div>
        <input
          id="plate-sharpness"
          type="range"
          min="0"
          max="100"
          value={sharpness}
          onChange={(event) => {
            setSharpness(Number(event.target.value));
            setFeedback(null);
          }}
          className="h-2 w-full cursor-pointer appearance-none rounded-full bg-border accent-[hsl(var(--primary))]"
        />
        <p className="mt-2 text-[11px] text-muted-foreground">
          {readable
            ? "أصبحت اللوحة واضحة! اقرأ الرقم وابحث عنه."
            : "زد وضوح الصورة حتى تقرأ اللوحة."}
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex-1">
          <label htmlFor="plate-input" className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            رقم اللوحة
          </label>
          <input
            id="plate-input"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="DZ-0000-00"
            className="h-11 w-full rounded-lg border border-border bg-black/50 px-3 font-mono text-base uppercase tracking-[0.14em] outline-none transition focus:border-primary/70"
          />
        </div>
        <button onClick={verify} disabled={locked} className="btn-gold !px-5 !py-2.5 text-sm">
          ابحث <ScanSearch className="h-4 w-4" />
        </button>
      </div>

      {feedback ? (
        <p className={`flex items-center gap-2 text-sm ${feedback.ok ? "text-emerald-300" : "text-rose-300"}`}>
          {feedback.ok ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />} {feedback.text}
        </p>
      ) : null}
    </div>
  );
}