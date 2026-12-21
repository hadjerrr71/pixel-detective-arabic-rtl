import { lazy, Suspense, useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Compass, Lock, Play, Search, Sparkles, Trophy } from "lucide-react";
import { MISSIONS, locationById } from "@/lib/game/missions";
import { loadSave, difficultyById } from "@/lib/game/save";
import NewGameModal from "@/components/menu/NewGameModal";

const Hero3D = lazy(() => import("@/components/menu/Hero3D"));

export const Route = createFileRoute("/")({
  component: MenuPage,
  head: () => ({
    meta: [
      { title: "المحقق الصغير — أدوات الصورة السحرية" },
      {
        name: "description",
        content:
          "مغامرة تحقيق ثلاثية الأبعاد: استكشف خمسة أماكن، واجمع الأدلة، واكشف اللص بألغاز الصور.",
      },
    ],
  }),
});

function MenuPage() {
  const navigate = useNavigate();
  const [save, setSave] = useState(null);
  const [modal, setModal] = useState(false);

  useEffect(() => {
    setSave(loadSave());
  }, []);

  const startNew = (name, difficulty) => {
    setModal(false);
    navigate({ to: "/jeu", search: { mission: 1, fresh: 1, name, difficulty } });
  };

  const continueGame = () => {
    navigate({ to: "/jeu", search: { mission: save?.current || 1 } });
  };

  const level = difficultyById(save?.difficulty);
  const unlocked = save?.unlocked || 1;

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 grain" />

      <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Link to="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-primary/40 bg-primary/10">
            <Search className="h-5 w-5 text-primary" />
          </span>
          <span className="font-heading text-lg tracking-[0.34em] text-foreground">المحقق</span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          <Link to="/missions" className="text-sm text-muted-foreground transition hover:text-primary">
            القضايا
          </Link>
          <Link to="/guide" className="text-sm text-muted-foreground transition hover:text-primary">
            طريقة اللعب
          </Link>
          {save ? (
            <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary">
              {save.playerName} · {save.score} نقطة
            </span>
          ) : null}
        </nav>
        <button onClick={() => setModal(true)} className="btn-gold !px-5 !py-2.5 text-sm md:hidden">
          العب
        </button>
      </header>

      <main className="relative z-10 mx-auto grid max-w-7xl items-center gap-14 px-6 pb-16 pt-4 lg:grid-cols-[1.05fr_0.95fr] lg:pt-10">
        <section className="animate-rise">
          <span className="label-caps inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-1.5 text-primary">
            <Sparkles className="h-3.5 w-3.5" /> مغامرة ثلاثية الأبعاد · من ١٠ إلى ١٥ سنة
          </span>

          <h1 className="mt-7 font-display text-6xl leading-[0.92] tracking-tight sm:text-7xl lg:text-8xl">
            <span className="gold-text">المحقق</span>
          </h1>
          <p className="mt-3 font-heading text-xl tracking-[0.22em] text-foreground/70 sm:text-2xl">
            أسرار الصور
          </p>

          <p className="mt-7 max-w-xl text-balance text-base leading-relaxed text-muted-foreground sm:text-lg">
            رافق كونان في خمسة أماكن، وتحدّث مع كوغورو وأغاسا، واجمع الأدلة لكشف اللص!
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <button onClick={() => setModal(true)} className="btn-gold">
              <Play className="h-4 w-4" /> لعبة جديدة
            </button>
            {save ? (
              <button onClick={continueGame} className="btn-ghost-gold">
                تابع التحقيق <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <Link to="/missions" className="btn-ghost-gold">
                عرض القضايا
              </Link>
            )}
            <Link to="/guide" className="inline-flex items-center gap-2 px-2 py-3 text-sm text-muted-foreground transition hover:text-primary">
              <BookOpen className="h-4 w-4" /> كيف نلعب؟
            </Link>
          </div>

          {save ? (
            <div className="panel mt-8 inline-flex flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4 text-sm">
              <span className="text-muted-foreground">
                المحقق <strong className="text-foreground">{save.playerName}</strong>
              </span>
              <span className="text-muted-foreground">
                المستوى <strong className="text-primary">{level.label}</strong>
              </span>
              <span className="text-muted-foreground">
                التقدم{" "}
                <strong className="text-foreground">
                  {Math.min(unlocked, MISSIONS.length)} / {MISSIONS.length}
                </strong>
              </span>
            </div>
          ) : (
            <p className="mt-8 text-xs text-muted-foreground">
              لا توجد لعبة محفوظة بعد. سيُحفظ تقدمك تلقائيًا.
            </p>
          )}
        </section>

        <section className="relative">
          <div className="panel relative h-[420px] overflow-hidden rounded-[28px] sm:h-[480px]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(216,178,106,0.22),transparent_62%)]" />
            <div className="absolute inset-0">
              <Suspense fallback={<div className="h-full w-full animate-pulse bg-primary/5" />}>
                <Hero3D />
              </Suspense>
            </div>
            <div className="pointer-events-none absolute left-6 top-6">
              <p className="label-caps text-primary/80">بطل اللعبة</p>
              <p className="mt-1 font-heading text-2xl tracking-wide">كونان</p>
            </div>
            <div className="pointer-events-none absolute bottom-6 left-6 right-6 flex items-end justify-between">
              <div className="flex gap-2">
                {["kogoro", "prof", "kid"].map((kind) => (
                  <span key={kind} className="rounded-full border border-border/70 bg-black/40 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                    {kind === "kogoro" ? "كوغورو" : kind === "prof" ? "أغاسا" : "كيد"}
                  </span>
                ))}
              </div>
              <span className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                <Trophy className="h-3.5 w-3.5 text-primary" /> {save?.score || 0} نقطة
              </span>
            </div>
          </div>
          <div className="absolute -right-3 -top-3 hidden rotate-3 rounded-xl border border-primary/30 bg-background/90 px-4 py-2 text-xs text-primary shadow-lg sm:block">
            شخصيات ثلاثية الأبعاد
          </div>
        </section>
      </main>

      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-20">
        <div className="hairline mb-8" />
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="label-caps text-primary/80">ملفات التحقيق</p>
            <h2 className="mt-2 font-heading text-2xl tracking-wide">خمسة أماكن للاستكشاف</h2>
          </div>
          <Link to="/missions" className="hidden items-center gap-2 text-sm text-muted-foreground transition hover:text-primary sm:inline-flex">
            كل القضايا <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="no-scrollbar -mx-6 flex snap-x gap-4 overflow-x-auto px-6 pb-2">
          {MISSIONS.map((mission) => {
            const locked = mission.id > unlocked;
            const done = Boolean(save?.completed?.[mission.id]);
            const content = (
              <div
                className={`group relative h-full w-[248px] shrink-0 snap-start overflow-hidden rounded-2xl border p-5 transition-all duration-300 ${
                  locked
                    ? "border-border/40 bg-card/40"
                    : "border-border/70 bg-card/80 hover:-translate-y-1 hover:border-primary/60"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground">
                    {mission.bonus ? "إضافي" : `0${mission.id}`}
                  </span>
                  {locked ? (
                    <Lock className="h-4 w-4 text-muted-foreground/60" />
                  ) : done ? (
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] uppercase tracking-wider text-emerald-300">
                      تم الحل
                    </span>
                  ) : (
                    <Compass className="h-4 w-4 text-primary" />
                  )}
                </div>
                <h3 className={`mt-4 font-heading text-lg leading-tight ${locked ? "text-muted-foreground" : "text-foreground"}`}>
                  {mission.title}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">{locationById(mission.location).name}</p>
                <div className="mt-5 flex items-center justify-between text-[11px] uppercase tracking-[0.16em]">
                  <span className="text-muted-foreground">{mission.steps.length} مهام</span>
                  <span className="text-primary/80">+{mission.reward} نقطة</span>
                </div>
                <div className="absolute inset-x-0 bottom-0 h-[2px] scale-x-0 bg-primary/70 transition-transform duration-300 group-hover:scale-x-100" />
              </div>
            );
            if (locked) return <div key={mission.id}>{content}</div>;
            return (
              <Link key={mission.id} to="/jeu" search={{ mission: mission.id }} className="block h-full">
                {content}
              </Link>
            );
          })}
        </div>
      </section>

      <footer className="relative z-10 border-t border-border/50 px-6 py-6 text-center text-xs text-muted-foreground">
        DETECTIVE · jeu éducatif d'enquête — sauvegarde automatique locale, aucune connexion requise.
      </footer>

      <NewGameModal open={modal} onClose={() => setModal(false)} onStart={startNew} />
    </div>
  );
}