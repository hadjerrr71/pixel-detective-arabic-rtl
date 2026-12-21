import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { MISSIONS, missionById } from "@/lib/game/missions";
import { defaultSave, loadSave, writeSave } from "@/lib/game/save";
import { audio } from "@/lib/game/audio";
import GameHud from "./GameHud";
import DialogueOverlay from "./DialogueOverlay";
import PuzzleModal from "./PuzzleModal";
import NotebookPanel from "./NotebookPanel";
import { BriefingOverlay, CompleteOverlay, DefeatOverlay, Toast } from "./Overlays";

export default function GameScreen({ missionId, onExit }) {
  const mission = useMemo(() => missionById(missionId), [missionId]);
  const navigate = useNavigate();

  const hostRef = useRef(null);
  const engineRef = useRef(null);
  const saveRef = useRef(null);
  const doneRef = useRef([]);
  const attemptsRef = useRef(0);
  const failedStepRef = useRef(null);
  const busyRef = useRef(true);
  const mountedRef = useRef(true);
  const eventRef = useRef(() => {});

  const [save, setSave] = useState(null);
  const [ready, setReady] = useState(false);
  const [done, setDone] = useState([]);
  const [near, setNear] = useState(null);
  const [dialogue, setDialogue] = useState(null);
  const [puzzle, setPuzzle] = useState(null);
  const [panel, setPanel] = useState(null);
  const [tab, setTab] = useState("indices");
  const [briefing, setBriefing] = useState(true);
  const [complete, setComplete] = useState(false);
  const [defeat, setDefeat] = useState(false);
  const [searching, setSearching] = useState(false);
  const [aerial, setAerial] = useState(false);
  const [toast, setToast] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [earned, setEarned] = useState(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // تحميل الحفظ وتقدم القضية.
  useEffect(() => {
    const data = loadSave() || defaultSave();
    saveRef.current = data;
    setSave(data);
    const progress = data.progress?.[mission.id] || [];
    doneRef.current = progress;
    setDone(progress);
    audio.setEnabled(data.sound !== false);
  }, [mission.id]);

  const persist = useCallback((patch) => {
    const next = { ...saveRef.current, ...patch };
    saveRef.current = next;
    setSave(next);
    writeSave(next);
  }, []);

  const markStep = useCallback(
    (stepId, points = 0) => {
      const nextDone = doneRef.current.includes(stepId) ? doneRef.current : [...doneRef.current, stepId];
      doneRef.current = nextDone;
      setDone(nextDone);
      engineRef.current?.removeMarker(stepId);

      const finished = mission.steps.every((step) => nextDone.includes(step.id));
      const progress = { ...(saveRef.current.progress || {}), [mission.id]: nextDone };
      const score = (saveRef.current.score || 0) + points + (finished ? mission.reward : 0);

      const patch = {
        score,
        progress,
        bestScore: Math.max(saveRef.current.bestScore || 0, score),
      };
      if (finished) {
        patch.completed = { ...(saveRef.current.completed || {}), [mission.id]: { at: Date.now() } };
        patch.unlocked = Math.max(saveRef.current.unlocked || 1, Math.min(5, mission.id + 1));
        patch.current = Math.min(5, mission.id + 1);
      }
      persist(patch);
      setEarned((value) => value + points + (finished ? mission.reward : 0));

      if (finished) {
        engineRef.current?.setPaused(true);
        window.setTimeout(() => {
          if (!mountedRef.current) return;
          setComplete(true);
          audio.sfx("success");
        }, 900);
      }
    },
    [mission, persist]
  );

  const addClue = useCallback(
    (step) => {
      const clue = { ...step.clue, mission: mission.id };
      const existing = saveRef.current.clues || [];
      if (existing.some((item) => item.id === clue.id)) return;
      persist({ clues: [...existing, clue] });
    },
    [mission.id, persist]
  );

  const handleInteract = useCallback(
    (stepId) => {
      if (busyRef.current) return;
      const step = mission.steps.find((item) => item.id === stepId);
      if (!step) return;
      if (doneRef.current.includes(stepId)) {
        setToast("سُجّل هذا في الدفتر بالفعل.");
        return;
      }
      audio.sfx("click");
      if (step.type === "talk") {
        engineRef.current?.setPaused(true);
        setDialogue(step);
      } else if (step.type === "clue") {
        addClue(step);
        markStep(step.id, 35);
        setToast(`أُضيف دليل: ${step.clue.name}`);
        audio.sfx("clue");
      } else if (step.type === "puzzle") {
        if (step.puzzle.type === "hunt") {
          engineRef.current?.startHunt();
          setToast("بدأت المطاردة! ابحث عن كايتو كيد.");
        } else if (step.puzzle.type === "search") {
          engineRef.current?.enterSearch();
          setSearching(true);
          setToast("حرّك الكشاف بالفأرة.");
        } else {
          failedStepRef.current = step;
          attemptsRef.current = 0;
          setAttempts(0);
          engineRef.current?.setPaused(true);
          setPuzzle(step);
        }
      }
    },
    [addClue, markStep, mission]
  );

  // Mise à jour du gestionnaire d'événements du moteur à chaque rendu.
  useEffect(() => {
    eventRef.current = (name, payload) => {
      if (name === "ready") {
        setReady(true);
        doneRef.current.forEach((id) => engineRef.current?.removeMarker(id));
        if (!briefing) engineRef.current?.setPaused(false);
      } else if (name === "near") {
        setNear(payload);
      } else if (name === "interact") {
        handleInteract(payload);
      } else if (name === "search:start") {
        setSearching(true);
      } else if (name === "search:exit") {
        setSearching(false);
      } else if (name === "search:found") {
        setSearching(false);
        audio.sfx("found");
        engineRef.current?.exitSearch(true);
        setToast("تم تحديد مكان المشتبه به!");
        markStep("m4-puzzle", 100);
      } else if (name === "hunt:fled") {
        audio.sfx("click");
        setToast("إنه يهرب! لا تدعه يفلت!");
      } else if (name === "hunt:caught") {
        audio.sfx("found");
        setToast("أمسكنا بكايتو كيد!");
        const huntStep = mission.steps.find((step) => step.type === "puzzle" && step.puzzle?.type === "hunt");
        if (huntStep) markStep(huntStep.id, 100);
      } else if (name === "aerial") {
        setAerial(Boolean(payload));
      }
    };
  });

  // Démarrage du moteur 3D.
  useEffect(() => {
    let cancelled = false;
    let engine = null;
    (async () => {
      const { GameEngine } = await import("@/lib/game/engine");
      if (cancelled || !hostRef.current) return;
      engine = new GameEngine(hostRef.current, {
        mission,
        onEvent: (name, payload) => eventRef.current(name, payload),
      });
      engineRef.current = engine;
      await engine.init();
    })();
    return () => {
      cancelled = true;
      engine?.dispose();
      engineRef.current = null;
    };
  }, [mission]);

  useEffect(() => {
    busyRef.current = Boolean(
      briefing || dialogue || puzzle || panel || complete || defeat || searching || !ready
    );
  }, [briefing, dialogue, puzzle, panel, complete, defeat, searching, ready]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const resume = () => engineRef.current?.setPaused(false);

  const startMission = () => {
    audio.ensure();
    audio.setEnabled(saveRef.current?.sound !== false);
    setBriefing(false);
    resume();
  };

  const closeDialogue = () => {
    setDialogue(null);
    resume();
  };

  const finishDialogue = (points) => {
    if (dialogue) markStep(dialogue.id, points);
    setDialogue(null);
    audio.sfx("success");
    if (mission.steps.some((step) => !doneRef.current.includes(step.id))) resume();
  };

  const solvePuzzle = () => {
    if (!puzzle) return;
    markStep(puzzle.id, 100);
    setPuzzle(null);
    audio.sfx("success");
    if (mission.steps.some((step) => !doneRef.current.includes(step.id))) resume();
  };

  const failPuzzle = () => {
    attemptsRef.current += 1;
    setAttempts(attemptsRef.current);
    audio.sfx("error");
    if (attemptsRef.current >= 3) {
      setPuzzle(null);
      setDefeat(true);
      engineRef.current?.setPaused(true);
    }
  };

  const retryPuzzle = () => {
    setDefeat(false);
    attemptsRef.current = 0;
    setAttempts(0);
    setPuzzle(failedStepRef.current);
  };

  const closePuzzle = () => {
    setPuzzle(null);
    resume();
  };

  const openPanel = (which) => {
    setPanel(which);
    setTab(which === "tableau" ? "tableau" : "indices");
    engineRef.current?.setPaused(true);
  };

  const closePanel = () => {
    setPanel(null);
    if (!dialogue && !puzzle && !defeat && !complete && !searching) resume();
  };

  const toggleSound = () => {
    const enabled = !(saveRef.current?.sound !== false);
    persist({ sound: enabled });
    audio.setEnabled(enabled);
    if (enabled) audio.sfx("click");
  };

  const saveNotes = (text) => persist({ notes: text });

  const linkClues = (a, b) => {
    const links = saveRef.current.links || [];
    if (links.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) return;
    persist({ links: [...links, [a, b]] });
  };

  const unlinkClue = (id) => {
    const links = saveRef.current.links || [];
    persist({ links: links.filter(([a, b]) => a !== id && b !== id) });
  };

  const moveClue = (id, position) => {
    persist({ positions: { ...(saveRef.current.positions || {}), [id]: position } });
  };

  const nextMission = MISSIONS.find((item) => item.id === mission.id + 1);
  const sound = save?.sound !== false;
  const allClues = save?.clues || [];

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#05070c]">
      <div ref={hostRef} className="absolute inset-0" />

      {!ready ? (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-[#05070c]">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">جارٍ فتح الملف…</p>
        </div>
      ) : null}

      <GameHud
        mission={mission}
        save={save}
        done={done}
        near={near}
        searching={searching}
        aerial={aerial}
        onAerial={() => engineRef.current?.toggleAerial()}
        sound={sound}
        onToggleSound={toggleSound}
        onInteract={handleInteract}
        onOpenPanel={openPanel}
        onExit={onExit}
        onVirtual={(x, z) => engineRef.current?.setVirtualDirection(x, z)}
      />

      <Toast message={toast} />

      {dialogue ? <DialogueOverlay step={dialogue} onDone={finishDialogue} onClose={closeDialogue} /> : null}

      {puzzle ? (
        <PuzzleModal
          step={puzzle}
          attempts={attempts}
          onSolve={solvePuzzle}
          onFail={failPuzzle}
          onClose={closePuzzle}
        />
      ) : null}

      {panel ? (
        <NotebookPanel
          tab={tab}
          onTab={setTab}
          clues={allClues}
          notes={save?.notes || ""}
          onNotes={saveNotes}
          links={save?.links || []}
          onLink={linkClues}
          onUnlink={unlinkClue}
          positions={save?.positions || {}}
          onMove={moveClue}
          onClose={closePanel}
        />
      ) : null}

      {briefing ? (
        <BriefingOverlay mission={mission} playerName={save?.playerName || "المحقق"} onStart={startMission} />
      ) : null}

      {complete ? (
        <CompleteOverlay
          mission={mission}
          nextMission={nextMission}
          earned={earned}
          score={save?.score || 0}
          clues={allClues.length}
          onNext={() => navigate({ to: "/jeu", search: { mission: nextMission.id } })}
          onMenu={() => navigate({ to: "/missions" })}
        />
      ) : null}

      {defeat ? <DefeatOverlay onRetry={retryPuzzle} onNotebook={() => { setDefeat(false); openPanel("carnet"); }} /> : null}
    </div>
  );
}