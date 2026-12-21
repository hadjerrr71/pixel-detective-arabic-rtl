import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { solutionOf } from "@/lib/game/missions";
import { processImageSobel } from "@/lib/game/sobel";

function Grid({ values }) {
  return (
    <div dir="ltr" className="grid w-fit grid-cols-3 gap-1.5">
      {values.map((value, index) => (
        <span
          key={index}
          className={`flex h-9 w-9 items-center justify-center rounded-md border border-border/70 bg-black/50 font-mono text-xs ${
            value < 0 ? "text-rose-300" : "text-foreground"
          }`}
        >
          {value}
        </span>
      ))}
    </div>
  );
}

// Choix du filtre puis calcul de la réponse de Sobel.
export default function FilterSumPuzzle({ puzzle, onSolve, onFail }) {
  const { sum } = solutionOf(puzzle);
  const [filter, setFilter] = useState(null);
  const [total, setTotal] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [locked, setLocked] = useState(false);
  const [processedImage, setProcessedImage] = useState(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    let active = true;
    if (filter !== "sobel" || !puzzle.image) { setProcessedImage(null); return undefined; }
    setProcessing(true);
    processImageSobel(puzzle.image).then((src) => { if (active) setProcessedImage(src); }).catch(() => { if (active) setProcessedImage(null); }).finally(() => { if (active) setProcessing(false); });
    return () => { active = false; };
  }, [filter, puzzle.image]);

  const verify = () => {
    if (locked) return;
    if (!filter) {
      setFeedback({ ok: false, text: "اختر أداة أولًا." });
      return;
    }
    if (filter !== "sobel") {
      setFeedback({ ok: false, text: "هذه الأداة لا تكشف الحواف. جرّب كاشف الحواف." });
      onFail();
      return;
    }
    if (total.trim() === "") {
      setFeedback({ ok: false, text: "اختيار صحيح! احسب المجموع الآن." });
      return;
    }
    if (Number(total) !== sum) {
      setFeedback({ ok: false, text: "الأداة صحيحة، لكن المجموع غير صحيح." });
      onFail();
      return;
    }
    setFeedback({ ok: true, text: "ظهرت الحواف! البصمة واضحة الآن." });
    setLocked(true);
    setTimeout(onSolve, 700);
  };

  return (
    <div className="space-y-5">
      {puzzle.image ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <figure className="overflow-hidden rounded-xl border border-border/70 bg-black/40">
            <img src={puzzle.image} alt="بصمة الإصبع الأصلية على النافذة" className="h-40 w-full object-contain bg-[#f3f2ed]" />
            <figcaption className="px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              الصورة الأصلية — البصمة
            </figcaption>
          </figure>
          <figure className="overflow-hidden rounded-xl border border-border/70 bg-black/40">
            {processedImage ? (
              <img src={processedImage} alt="البصمة بعد كشف الحواف" className="h-40 w-full object-contain bg-black" />
            ) : (
              <div className="flex h-40 items-center justify-center px-4 text-center text-xs text-muted-foreground">
                {processing ? "جارٍ كشف الحواف…" : "اختر كاشف الحواف لإظهار الحدود."}
              </div>
            )}
            <figcaption className="px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              بعد الفحص — الحواف
            </figcaption>
          </figure>
        </div>
      ) : null}

      <div className="grid gap-2 sm:grid-cols-3">
        {puzzle.filters.map((option) => (
          <button
            key={option.id}
            onClick={() => {
              setFilter(option.id);
              setFeedback(null);
            }}
            className={`rounded-xl border p-3 text-right transition ${
              filter === option.id ? "border-primary/70 bg-primary/10" : "border-border bg-black/40 hover:border-primary/40"
            }`}
          >
            <span className="text-xs font-semibold text-primary/80">{option.label}</span>
            <span className="mt-1 block text-xs text-muted-foreground">{option.desc}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-end gap-5">
        <div>
          <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">جدول الأرقام</p>
          <Grid values={puzzle.matrix.flat()} />
        </div>
        <div>
          <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">كاشف الحواف</p>
          <Grid values={puzzle.kernel.flat()} />
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="filter-sum" className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            مجموع نتائج الضرب
          </label>
          <input
            id="filter-sum"
            value={total}
            onChange={(event) => setTotal(event.target.value)}
            inputMode="numeric"
            className="h-11 w-32 rounded-lg border border-primary/40 bg-black/50 px-3 text-center font-mono text-base outline-none transition focus:border-primary"
          />
        </div>
        <button onClick={verify} disabled={locked} className="btn-gold !px-5 !py-2.5 text-sm">
          تحقق <Check className="h-4 w-4" />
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