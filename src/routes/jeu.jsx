import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import GameScreen from "@/components/game/GameScreen";
import { defaultSave, loadSave, writeSave } from "@/lib/game/save";

export const Route = createFileRoute("/jeu")({
  validateSearch: (search) => ({
    mission: search.mission ? Number(search.mission) : undefined,
    fresh: search.fresh ? Number(search.fresh) : undefined,
    name: typeof search.name === "string" ? search.name : undefined,
    difficulty: typeof search.difficulty === "string" ? search.difficulty : undefined,
  }),
  head: () => ({
    meta: [{ title: "التحقيق مستمر — المحقق الصغير" }],
  }),
  component: GameRoute,
});

// Écran d'attente identique côté serveur et côté navigateur (pas de décalage d'hydratation).
function LoadingScreen() {
  return (
    <div className="flex h-[100dvh] w-full flex-col items-center justify-center gap-3 bg-[#05070c]">
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
      <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">جارٍ فتح الملف…</p>
    </div>
  );
}

function GameRoute() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [state, setState] = useState(null);

  useEffect(() => {
    let data = loadSave();
    if (search.fresh || !data) {
      data = defaultSave(search.name || "المحقق", search.difficulty || "normal");
      writeSave(data);
    }
    const raw = Number(search.mission) || data.current || 1;
    const missionId = Math.min(5, Math.max(1, raw));
    setState({ missionId });
    // On retire les paramètres de création : un rafraîchissement ne repart pas de zéro.
    if (search.fresh) navigate({ to: "/jeu", search: { mission: missionId }, replace: true });
  }, [search.fresh, search.mission, navigate]);

  if (!state) return <LoadingScreen />;

  return (
    <GameScreen
      key={state.missionId}
      missionId={state.missionId}
      onExit={() => navigate({ to: "/missions" })}
    />
  );
}