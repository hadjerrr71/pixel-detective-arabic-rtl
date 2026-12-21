import { useState } from "react";
import { Check, Loader2, ScanLine } from "lucide-react";
import { compareImages } from "@/lib/game/sobel";

// Comparaison réelle de contours (Sobel) entre deux photos.
export default function ImageComparePuzzle({ puzzle, onSolve, onFail }) {
  const [stage, setStage] = useState("idle");
  const [result, setResult] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [locked, setLocked] = useState(false);

  const run = async () => {
    setStage("loading");
    try {
      const output = await compareImages(puzzle.a, puzzle.b, 200);
      setResult(output);
      setStage("done");
    } catch {
      setStage("error");
    }
  };

  const answer = (option) => {
    if (locked) return;
    if (option.ok) {
      setFeedback({ ok: true, text: option.reply });
      setLocked(true);
      setTimeout(onSolve, 800);
    } else {
      setFeedback({ ok: false, text: option.reply });
      onFail();
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <figure>
          <img src={puzzle.a} alt="الصورة الأصلية" className="h-36 w-full rounded-xl border border-border/70 object-cover" />
          <figcaption className="mt-1 text-center text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            الصورة الأصلية ١٩٠٢
          </figcaption>
        </figure>
        <figure>
          <img src={puzzle.b} alt="القطعة المعروضة في المتحف" className="h-36 w-full rounded-xl border border-border/70 object-cover" />
          <figcaption className="mt-1 text-center text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            القطعة المعروضة
          </figcaption>
        </figure>
      </div>

      {stage !== "done" ? (
        <button onClick={run} disabled={stage === "loading"} className="btn-gold w-full !py-2.5 text-sm">
          {stage === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanLine className="h-4 w-4" />}
          {stage === "loading" ? "جارٍ كشف الحواف…" : "اكشف حدود الصورة"}
        </button>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {[
              { src: result.a, label: "حدود الصورة أ" },
              { src: result.b, label: "حدود الصورة ب" },
              { src: result.diff, label: "الاختلافات" },
            ].map((item) => (
              <figure key={item.label}>
                <img src={item.src} alt={item.label} className="aspect-square w-full rounded-lg border border-border/70 object-cover" />
                <figcaption className="mt-1 text-center text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                  {item.label}
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="rounded-lg border border-border/70 bg-black/40 px-3 py-2 text-xs text-muted-foreground">
            نتيجة الفحص: <span className="font-mono text-primary">{(result.ratio * 100).toFixed(1)} %</span> من الحواف
            غير متطابقة (المناطق الحمراء).
          </p>
        </div>
      )}

      {stage === "error" ? (
        <p className="text-sm text-rose-300">تعذّر فحص الصورتين.</p>
      ) : null}

      {stage === "done" ? (
        <div className="space-y-2">
          <p className="text-sm text-foreground/90">{puzzle.question}</p>
          {puzzle.options.map((option) => (
            <button
              key={option.text}
              onClick={() => answer(option)}
              className="w-full rounded-xl border border-border/70 bg-black/40 px-4 py-3 text-right text-sm transition hover:border-primary/60 hover:bg-primary/5"
            >
              {option.text}
            </button>
          ))}
        </div>
      ) : null}

      {feedback ? (
        <p className={`flex items-center gap-2 text-sm ${feedback.ok ? "text-emerald-300" : "text-rose-300"}`}>
          <Check className="h-4 w-4" /> {feedback.text}
        </p>
      ) : null}
    </div>
  );
}