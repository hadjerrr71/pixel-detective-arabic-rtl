import { useState } from "react";
import { Check, X } from "lucide-react";
import { solutionOf } from "@/lib/game/missions";

function Grid({ values }) {
  return (
    <div dir="ltr" className="grid w-fit grid-cols-3 gap-1.5">
      {values.map((value, index) => (
        <span
          key={index}
          className={`flex h-10 w-10 items-center justify-center rounded-md border border-border/70 bg-black/50 font-mono text-sm ${
            value < 0 ? "text-rose-300" : "text-foreground"
          }`}
        >
          {value}
        </span>
      ))}
    </div>
  );
}

// Convolution 3×3 : l'énigme d'origine de la mission 1.
export default function ConvolutionPuzzle({ puzzle, onSolve, onFail }) {
  const { products, sum } = solutionOf(puzzle);
  const [values, setValues] = useState(Array(9).fill(""));
  const [total, setTotal] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [locked, setLocked] = useState(false);

  const setValue = (index, value) => {
    const next = [...values];
    next[index] = value;
    setValues(next);
  };

  const verify = () => {
    if (locked) return;
    const numbers = values.map((value) => (value.trim() === "" ? null : Number(value)));
    if (numbers.some((value) => value === null || Number.isNaN(value))) {
      setFeedback({ ok: false, text: "أكمل خانات الضرب التسع." });
      return;
    }
    if (numbers.some((value, index) => value !== products[index])) {
      setFeedback({ ok: false, text: "هناك نتيجة خاطئة. راجع الإشارات السالبة." });
      onFail();
      return;
    }
    if (total.trim() === "") {
      setFeedback({ ok: false, text: "إجابات الضرب صحيحة! اجمعها الآن." });
      return;
    }
    if (Number(total) !== sum) {
      setFeedback({ ok: false, text: "نتائج الضرب صحيحة، لكن المجموع خاطئ." });
      onFail();
      return;
    }
    setFeedback({ ok: true, text: "وجدنا المفتاح! الرسالة تُفتح…" });
    setLocked(true);
    setTimeout(onSolve, 700);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">جدول أرقام الصورة</p>
          <Grid values={puzzle.matrix.flat()} />
        </div>
        <span className="pb-3 font-heading text-xl text-primary">×</span>
        <div>
          <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">أداة الفحص</p>
          <Grid values={puzzle.kernel.flat()} />
        </div>
      </div>

      <div>
        <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">نتائج الضرب (خانة بخانة)</p>
        <div className="grid w-fit grid-cols-3 gap-2">
          {values.map((value, index) => (
            <input
              key={index}
              value={value}
              onChange={(event) => setValue(index, event.target.value)}
              inputMode="numeric"
              aria-label={`نتيجة الضرب ${index + 1}`}
              className="h-11 w-14 rounded-lg border border-border bg-black/50 text-center font-mono text-sm outline-none transition focus:border-primary/70"
            />
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="conv-total" className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            مجموع نتائج الضرب
          </label>
          <input
            id="conv-total"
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