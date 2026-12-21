import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Lock, Play, RotateCcw, Search } from "lucide-react";
import { locationById, MISSIONS } from "@/lib/game/missions";
import { clearSave, defaultSave, difficultyById, loadSave, writeSave } from "@/lib/game/save";

export const Route = createFileRoute("/missions")({
  component: MissionsPage,
  head: () => ({
    meta: [
      { title: "القضايا — المحقق" },
      { name: "description", content: "خمسة ملفات مليئة بالألغاز والأدلة." },
    ],
  }),
});

function MissionsPage() {
  const navigate = useNavigate();
  const [save, setSave] = useState(null);

  useEffect(() => {
    setSave(loadSave());
  }, []);

  const unlocked = save?.unlocked || 1;
  const level = difficultyById(save?.difficulty);
  const completedCount = save ? Object.keys(save.completed || {}).length : 0;

  const reset = () => {
    const fresh = defaultSave(save?.playerName || "المحقق", save?.difficulty || "normal");
    clearSave();
    writeSave(fresh);
    setSave(fresh);
  };

  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none absolute inset-0 grain" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> القائمة
        </Link>
        <span className="flex items-center gap-2 font-heading text-sm tracking-[0.3em]">
          <Search className="h-4 w-4 text-primary" /> المحقق
        </span>
        <Link to="/guide" className="text-sm text-muted-foreground transition hover:text-primary">
          طريقة اللعب
        </Link>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-6 pb-20">
        <p className="label-caps text-primary/80">لوحة القضايا</p>
        <h1 className="mt-3 font-heading text-4xl tracking-wide sm:text-5xl">ملفات التحقيق</h1>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
          حلّ القضية لفتح التالية. هل أنت مستعد للتحدي؟
        </p>

        {save ? (
          <div className="panel mt-6 flex flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4 text-sm">
            <span className="text-muted-foreground">
              المحقق <strong className="text-foreground">{save.playerName}</strong>
            </span>
            <span className="text-muted-foreground">
              المستوى <strong className="text-primary">{level.label}</strong>
            </span>
            <span className="text-muted-foreground">
              النقاط <strong className="text-foreground">{save.score}</strong>
            </span>
            <span className="text-muted-foreground">
              القضايا المحلولة <strong className="text-foreground">{completedCount} / 5</strong>
            </span>
            <button onClick={reset} className="ml-auto inline-flex items-center gap-2 text-xs text-muted-foreground transition hover:text-destructive">
              <RotateCcw className="h-3.5 w-3.5" /> ابدأ من جديد
            </button>
          </div>
        ) : (
          <div className="panel mt-6 flex flex-wrap items-center justify-between gap-4 px-5 py-4">
            <p className="text-sm text-muted-foreground">لا توجد لعبة جارية. اختر قضية للبدء.</p>
            <button onClick={() => navigate({ to: "/jeu", search: { mission: 1, fresh: 1 } })} className="btn-gold !px-5 !py-2.5 text-sm">
              لعبة جديدة
            </button>
          </div>
        )}

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {MISSIONS.map((mission) => {
            const locked = mission.id > unlocked;
            const solved = Boolean(save?.completed?.[mission.id]);
            return (
              <div
                key={mission.id}
                className={`group relative overflow-hidden rounded-2xl border p-6 transition-all duration-300 ${
                  locked ? "border-border/40 bg-card/40" : "border-border/70 bg-card/80 hover:-translate-y-1 hover:border-primary/60"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground">
                      {mission.bonus ? "ملف إضافي" : `الملف 0${mission.id}`} · {mission.chapter}
                    </p>
                    <h2 className={`mt-2 font-heading text-2xl tracking-wide ${locked ? "text-muted-foreground" : ""}`}>
                      {mission.title}
                    </h2>
                    <p className="mt-1 text-xs uppercase tracking-[0.16em] text-primary/70">
                      {locationById(mission.location).name}
                    </p>
                  </div>
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                      solved
                        ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-300"
                        : locked
                        ? "border-border/60 text-muted-foreground"
                        : "border-primary/40 bg-primary/10 text-primary"
                    }`}
                  >
                    {solved ? <Check className="h-4 w-4" /> : locked ? <Lock className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{mission.goal}</p>

                <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-4 text-[11px] uppercase tracking-[0.16em]">
                  <span className="text-muted-foreground">{mission.steps.length} أهداف · +{mission.reward} نقطة</span>
                  {locked ? (
                    <span className="text-muted-foreground/70">أكمل القضية السابقة أولًا</span>
                  ) : (
                    <Link
                      to="/jeu"
                      search={{ mission: mission.id }}
                      className="inline-flex items-center gap-1 text-primary transition group-hover:gap-2"
                    >
                      {solved ? "أعد اللعب" : "افتح"} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}