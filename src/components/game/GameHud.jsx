import { useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  Crosshair,
  Lightbulb,
  Map as MapIcon,
  Network,
  Search,
  Volume2,
  VolumeX,
} from "lucide-react";
import { locationById } from "@/lib/game/missions";

const TYPE_ICON = { talk: Search, clue: Lightbulb, puzzle: Crosshair };

// Interface de jeu : الأهداف والنقاط ودفتر الأدلة وأزرار التحكم.
export default function GameHud({
  mission,
  save,
  done,
  near,
  searching,
  aerial,
  onAerial,
  sound,
  onToggleSound,
  onInteract,
  onOpenPanel,
  onExit,
  onVirtual,
}) {
  const [openObjectives, setOpenObjectives] = useState(false);
  const completed = mission.steps.filter((step) => done.includes(step.id)).length;

  const press = (x, z) => ({
    onPointerDown: (event) => {
      event.preventDefault();
      onVirtual(x, z);
    },
    onPointerUp: () => onVirtual(0, 0),
    onPointerLeave: () => onVirtual(0, 0),
    onPointerCancel: () => onVirtual(0, 0),
  });

  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 p-3 sm:p-4">
        <div className="pointer-events-auto mx-auto flex max-w-5xl items-center gap-3 rounded-2xl border border-border/70 bg-black/60 px-3 py-2 backdrop-blur-xl sm:px-4">
          <button onClick={onExit} className="rounded-lg p-2 text-muted-foreground transition hover:bg-white/5 hover:text-foreground" aria-label="اخرج من القضية">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate font-heading text-sm tracking-wide sm:text-base">
              <span className="text-primary/80">{mission.chapter}</span> · {mission.title}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">{locationById(mission.location).name}</p>
          </div>
          {mission.cast ? (
            <div className="hidden items-center gap-2 rounded-lg border border-border/70 bg-black/40 py-1 pl-1 pr-2 md:flex">
              <img src={mission.cast.photo} alt={mission.cast.name} className="h-9 w-8 rounded object-cover" />
              <div className="leading-tight">
                <p className="text-[9px] uppercase tracking-[0.16em] text-primary/70">{mission.cast.role}</p>
                <p className="text-[11px] text-foreground/90">{mission.cast.name}</p>
              </div>
            </div>
          ) : null}
          <div className="hidden items-center gap-1 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs text-primary sm:flex">
            {save?.score || 0} نقطة
          </div>
          <button onClick={() => onOpenPanel("carnet")} className="rounded-lg p-2 text-muted-foreground transition hover:bg-white/5 hover:text-primary" aria-label="دفتر الأدلة">
            <BookOpen className="h-5 w-5" />
          </button>
          <button onClick={() => onOpenPanel("tableau")} className="hidden rounded-lg p-2 text-muted-foreground transition hover:bg-white/5 hover:text-primary sm:block" aria-label="لوحة الاستنتاج">
            <Network className="h-5 w-5" />
          </button>
          {mission.aerial ? (
            <button
              onClick={onAerial}
              className={`rounded-lg p-2 transition hover:bg-white/5 ${
                aerial ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-primary"
              }`}
              aria-label="منظر علوي"
            >
              <MapIcon className="h-5 w-5" />
            </button>
          ) : null}
          <button onClick={onToggleSound} className="rounded-lg p-2 text-muted-foreground transition hover:bg-white/5 hover:text-primary" aria-label="الصوت">
            {sound ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div className="pointer-events-none absolute right-3 top-20 z-20 w-[248px] max-w-[calc(100%-1.5rem)] sm:right-4 sm:top-24">
        <button
          onClick={() => setOpenObjectives((value) => !value)}
          className="pointer-events-auto flex w-full items-center justify-between rounded-xl border border-border/70 bg-black/60 px-3 py-2 text-right backdrop-blur-xl transition hover:border-primary/40"
        >
          <span className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            المهام {completed}/{mission.steps.length}
          </span>
          <ChevronDown className={`h-4 w-4 text-muted-foreground transition ${openObjectives ? "rotate-180" : ""}`} />
        </button>
        <div
          className={`mt-2 overflow-hidden rounded-xl border border-border/70 bg-black/60 backdrop-blur-xl transition-all duration-300 ${
            openObjectives ? "max-h-96 opacity-100" : "max-h-0 border-transparent opacity-0 md:max-h-96 md:opacity-100"
          }`}
        >
          <ul className="space-y-1 p-3">
            {mission.steps.map((step) => {
              const Icon = TYPE_ICON[step.type] || Search;
              const isDone = done.includes(step.id);
              return (
                <li key={step.id} className="flex items-start gap-2 text-[12px] leading-snug">
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                      isDone ? "border-emerald-400/70 bg-emerald-400/20 text-emerald-300" : "border-border text-muted-foreground"
                    }`}
                  >
                    {isDone ? "✓" : <Icon className="h-2.5 w-2.5" />}
                  </span>
                  <span className={isDone ? "text-muted-foreground line-through" : "text-foreground/90"}>{step.label}</span>
                </li>
              );
            })}
          </ul>
          <p className="border-t border-border/60 px-3 py-2 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            {mission.goal}
          </p>
        </div>
      </div>

      {searching ? (
        <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 -translate-y-1/2 text-center">
          <p className="mx-auto inline-block rounded-full border border-primary/40 bg-black/70 px-4 py-2 text-xs uppercase tracking-[0.24em] text-primary">
            حرّك الكشاف بالفأرة أو الأسهم
          </p>
        </div>
      ) : null}

      {near && !searching ? (
        <div className="absolute inset-x-0 bottom-24 z-20 flex justify-center px-4 sm:bottom-8">
          <button
            onClick={() => onInteract(near.id)}
            className="btn-gold pulse-ring !px-5 !py-2.5 text-sm"
          >
            <span className="hidden sm:inline">E —</span> {near.label}
          </button>
        </div>
      ) : null}

      <div dir="ltr" className="absolute bottom-4 right-4 z-20 grid grid-cols-3 gap-1.5 md:hidden">
        <span />
        <button {...press(0, 1)} className="h-11 w-11 rounded-lg border border-border/70 bg-black/60 text-lg backdrop-blur" aria-label="تقدّم">
          ↑
        </button>
        <span />
        <button {...press(-1, 0)} className="h-11 w-11 rounded-lg border border-border/70 bg-black/60 text-lg backdrop-blur" aria-label="يسار">
          ←
        </button>
        <button {...press(0, -1)} className="h-11 w-11 rounded-lg border border-border/70 bg-black/60 text-lg backdrop-blur" aria-label="تراجع">
          ↓
        </button>
        <button {...press(1, 0)} className="h-11 w-11 rounded-lg border border-border/70 bg-black/60 text-lg backdrop-blur" aria-label="يمين">
          →
        </button>
      </div>
    </>
  );
}