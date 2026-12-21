import { ArrowRight, Award, RotateCcw, ShieldAlert, Sparkles, Trophy } from "lucide-react";
import { locationById, SPEAKERS } from "@/lib/game/missions";

// Écran d'introduction de mission.
export function BriefingOverlay({ mission, playerName, onStart }) {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="panel animate-rise max-h-[92vh] w-full max-w-2xl overflow-y-auto p-6 sm:p-9">
        <p className="label-caps text-primary/80">
          {mission.chapter} · {locationById(mission.location).name}
        </p>
        <h2 className="mt-2 font-heading text-3xl tracking-wide sm:text-4xl">{mission.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          المحقق {playerName} · {locationById(mission.location).mood}
        </p>

        <div className="mt-6 space-y-3">
          {mission.brief.map((line, index) => {
            const speaker = SPEAKERS[line.speaker] || SPEAKERS.narrator;
            return (
              <p key={index} className="text-sm leading-relaxed text-foreground/90">
                <span className="mr-2 font-heading text-xs uppercase tracking-[0.14em]" style={{ color: speaker.color }}>
                  {speaker.name}
                </span>
                {line.text}
              </p>
            );
          })}
        </div>

        {mission.visualAssets?.length ? (
          <section className="mt-5">
            <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-primary/80">صور القضية</p>
            <div className={`grid gap-3 ${mission.visualAssets.length > 1 ? "sm:grid-cols-2" : "grid-cols-1"}`}>
              {mission.visualAssets.map((asset) => (
                <figure key={asset.src} className="overflow-hidden rounded-xl border border-border/70 bg-black/40">
                  <img
                    src={asset.src}
                    alt={asset.alt}
                    loading="lazy"
                    className="h-36 w-full object-cover sm:h-40"
                  />
                  <figcaption className="px-3 py-2 text-[10px] leading-relaxed text-muted-foreground">
                    {asset.label}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        ) : null}

        {mission.cast ? (
          <div className="mt-5 flex gap-4 rounded-xl border border-border/70 bg-black/40 p-3">
            <img
              src={mission.cast.photo}
              alt={mission.cast.name}
              className="h-28 w-24 shrink-0 rounded-lg border border-border/60 object-cover"
            />
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.22em] text-primary/80">{mission.cast.role}</p>
              <p className="mt-1 font-heading text-base tracking-wide">{mission.cast.name}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{mission.cast.text}</p>
            </div>
          </div>
        ) : null}

        <div className="mt-4 rounded-xl border border-primary/25 bg-primary/5 p-4">
          <p className="text-[10px] uppercase tracking-[0.24em] text-primary/80">المطلوب</p>
          <p className="mt-1 text-sm text-foreground">{mission.goal}</p>
        </div>

        <div className="mt-5 grid gap-2 text-[11px] uppercase tracking-[0.16em] text-muted-foreground sm:grid-cols-2">
          <span>التحرك: ZQSD أو WASD أو الأسهم</span>
          <span>زر Shift: الركض</span>
          <span>الفأرة: تحريك الكاميرا</span>
          <span>E: تفاعل</span>
        </div>

        <button onClick={onStart} className="btn-gold mt-7 w-full">
          ابدأ الاستكشاف <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

// نهاية القضية.
export function CompleteOverlay({ mission, nextMission, earned, score, clues, onNext, onMenu }) {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/85 p-4 backdrop-blur">
      <div className="panel animate-rise w-full max-w-2xl p-6 text-center sm:p-9">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-primary/40 bg-primary/10">
          <Trophy className="h-7 w-7 text-primary" />
        </span>
        <p className="label-caps mt-4 text-primary/80">تم حل القضية!</p>
        <h2 className="mt-2 font-heading text-3xl tracking-wide">{mission.title}</h2>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border/70 bg-black/30 p-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">النقاط المكتسبة</p>
            <p className="mt-1 font-heading text-xl text-primary">+{earned}</p>
          </div>
          <div className="rounded-xl border border-border/70 bg-black/30 p-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">مجموع النقاط</p>
            <p className="mt-1 font-heading text-xl">{score}</p>
          </div>
          <div className="rounded-xl border border-border/70 bg-black/30 p-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">الأدلة</p>
            <p className="mt-1 font-heading text-xl">{clues}</p>
          </div>
        </div>

        <div className="mt-6 space-y-2 text-right">
          {(mission.outro || []).map((line, index) => {
            const speaker = SPEAKERS[line.speaker] || SPEAKERS.narrator;
            return (
              <p key={index} className="text-sm leading-relaxed text-foreground/90">
                <span className="mr-2 font-heading text-xs uppercase tracking-[0.14em]" style={{ color: speaker.color }}>
                  {speaker.name}
                </span>
                {line.text}
              </p>
            );
          })}
        </div>

        <div className="mt-7 flex flex-col gap-2 sm:flex-row">
          {nextMission ? (
            <button onClick={onNext} className="btn-gold flex-1">
              <Sparkles className="h-4 w-4" /> {nextMission.bonus ? nextMission.title : `القضية 0${nextMission.id}`}
            </button>
          ) : (
            <button onClick={onMenu} className="btn-gold flex-1">
              <Award className="h-4 w-4" /> العودة إلى القائمة
            </button>
          )}
          <button onClick={onMenu} className="btn-ghost-gold flex-1">
            كل القضايا
          </button>
        </div>
      </div>
    </div>
  );
}

// Trois échecs : on propose de revoir ses indices plutôt que de bloquer l'enfant.
export function DefeatOverlay({ onRetry, onNotebook }) {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/85 p-4 backdrop-blur">
      <div className="panel animate-rise w-full max-w-md p-7 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-destructive/50 bg-destructive/15">
          <ShieldAlert className="h-6 w-6 text-destructive" />
        </span>
        <h2 className="mt-4 font-heading text-2xl tracking-wide">لن نستسلم!</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          لا بأس! راجع الأدلة وحاول من جديد.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <button onClick={onRetry} className="btn-gold">
            <RotateCcw className="h-4 w-4" /> أعد المحاولة
          </button>
          <button onClick={onNotebook} className="btn-ghost-gold">
            راجع الأدلة
          </button>
        </div>
      </div>
    </div>
  );
}

export function Toast({ message }) {
  if (!message) return null;
  return (
    <div className="pointer-events-none absolute left-1/2 top-20 z-30 -translate-x-1/2">
      <div className="animate-rise rounded-full border border-primary/40 bg-black/80 px-5 py-2 text-sm text-primary shadow-xl backdrop-blur">
        {message}
      </div>
    </div>
  );
}