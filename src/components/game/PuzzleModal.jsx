import { useState } from "react";
import { Lightbulb, X } from "lucide-react";
import ConvolutionPuzzle from "./puzzles/ConvolutionPuzzle";
import FilterSumPuzzle from "./puzzles/FilterSumPuzzle";
import ImageComparePuzzle from "./puzzles/ImageComparePuzzle";
import PlatePuzzle from "./puzzles/PlatePuzzle";

const COMPONENTS = {
  convolution: ConvolutionPuzzle,
  filterSum: FilterSumPuzzle,
  imageCompare: ImageComparePuzzle,
  plate: PlatePuzzle,
};

export default function PuzzleModal({ step, attempts, onSolve, onFail, onClose }) {
  const [hint, setHint] = useState(false);
  const puzzle = step.puzzle;
  const Component = COMPONENTS[puzzle.type];

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6">
      <div className="panel animate-rise max-h-[92vh] w-full max-w-2xl overflow-y-auto p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="label-caps text-primary/80">لغز</p>
            <h2 className="mt-1 font-heading text-2xl tracking-wide">{puzzle.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{puzzle.prompt}</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-muted-foreground transition hover:text-foreground" aria-label="إغلاق اللغز">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5">
          {Component ? (
            <Component puzzle={puzzle} onSolve={onSolve} onFail={onFail} />
          ) : (
            <p className="text-sm text-muted-foreground">هذا اللغز غير متاح.</p>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-3">
          <button
            onClick={() => setHint((value) => !value)}
            className="inline-flex items-center gap-2 text-xs text-muted-foreground transition hover:text-primary"
          >
            <Lightbulb className="h-3.5 w-3.5" /> {hint ? "إخفاء المساعدة" : "تحتاج مساعدة؟"}
          </button>
          <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">المحاولات: {attempts} / 3</span>
        </div>

        {hint ? (
          <p className="mt-2 rounded-lg border border-primary/25 bg-primary/5 px-3 py-2 text-xs text-primary/90">
            {puzzle.hint || "انظر إلى كل خانة جيدًا قبل الضرب."}
          </p>
        ) : null}
      </div>
    </div>
  );
}