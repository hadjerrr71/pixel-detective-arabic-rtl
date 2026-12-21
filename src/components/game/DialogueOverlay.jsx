import { useEffect, useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { SPEAKERS } from "@/lib/game/missions";
import { speak, stopSpeech } from "@/lib/game/speech";

// Fenêtre de dialogue avec choix de réponse.
export default function DialogueOverlay({ step, onDone, onClose }) {
  const dialogue = step.dialogue || {};
  const lines = dialogue.lines || [];
  const question = dialogue.question;
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);

  const line = lines[index];
  const speaker = SPEAKERS[line?.speaker] || SPEAKERS.narrator;
  const atEnd = index >= lines.length - 1;

  // الشخصيات تتحدث بصوت عربي عند توفره في الجهاز.
  useEffect(() => {
    if (line?.text) speak(line.text);
  }, [index, line?.text]);

  useEffect(() => {
    if (picked?.reply) speak(picked.reply);
  }, [picked]);

  useEffect(() => () => stopSpeech(), []);

  const next = () => {
    if (!atEnd) setIndex(index + 1);
  };

  const finish = () => {
    const points = picked?.ok ? 60 : picked ? 25 : 40;
    onDone(points);
  };

  return (
    <div className="absolute inset-0 z-30 flex items-end justify-center bg-gradient-to-t from-black/85 via-black/35 to-transparent p-3 text-right sm:p-6">
      <div className="panel animate-rise relative w-full max-w-3xl overflow-hidden p-5 sm:p-7">
        <button onClick={onClose} className="absolute right-4 top-4 text-muted-foreground transition hover:text-foreground" aria-label="إغلاق">
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border" style={{ borderColor: `${speaker.color}66`, color: speaker.color }}>
            {speaker.name.charAt(0)}
          </span>
          <div>
            <p className="font-heading text-sm tracking-wide" style={{ color: speaker.color }}>
              {speaker.name}
            </p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{speaker.role}</p>
          </div>
        </div>

        <p key={index} className="animate-fade mt-4 min-h-[72px] text-base leading-relaxed text-foreground/95 sm:text-lg">
          {line?.text}
        </p>

        {picked ? (
          <div className="mt-4 rounded-xl border border-border/70 bg-black/40 p-4">
            <p className="flex items-center gap-2 text-sm font-medium" style={{ color: picked.ok ? "#8fe0a6" : "#e8b06a" }}>
              {picked.ok ? <Check className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />} {picked.reply}
            </p>
          </div>
        ) : null}

        {atEnd && question && !picked ? (
          <div className="mt-5">
            <p className="text-xs uppercase tracking-[0.2em] text-primary/80">اختر إجابتك</p>
            <p className="mt-1 text-sm text-foreground/90">{question.text}</p>
            <div className="mt-3 grid gap-2">
              {question.options.map((option) => (
                <button
                  key={option.text}
                  onClick={() => setPicked(option)}
                  className="rounded-xl border border-border/70 bg-black/40 px-4 py-3 text-right text-sm transition hover:border-primary/60 hover:bg-primary/5"
                >
                  {option.text}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-5 flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            {index + 1} / {lines.length}
          </span>
          {atEnd && (!question || picked) ? (
            <button onClick={finish} className="btn-gold !px-5 !py-2.5 text-sm">
              {picked ? "إنهاء" : "تابع التحقيق"} <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button onClick={next} disabled={atEnd} className="btn-gold !px-5 !py-2.5 text-sm">
              التالي <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}