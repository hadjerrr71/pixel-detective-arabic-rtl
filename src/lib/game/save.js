// Sauvegarde locale de la progression (localStorage).
const KEY = "detective_save_v1";

export const DIFFICULTIES = [
  {
    id: "facile",
    label: "مبتدئ",
    hint: "تلميحات متاحة دائمًا",
    malus: 0,
  },
  {
    id: "normal",
    label: "محقق",
    hint: "كل تلميح يخصم ١٠ نقاط",
    malus: 10,
  },
  {
    id: "expert",
    label: "خبير",
    hint: "كل تلميح يخصم ٢٥ نقطة",
    malus: 25,
  },
];

export function defaultSave(name = "المحقق", difficulty = "normal") {
  return {
    version: 1,
    playerName: name || "المحقق",
    difficulty,
    unlocked: 1,
    current: 1,
    score: 0,
    bestScore: 0,
    completed: {},
    clues: [],
    links: [],
    notes: "",
    sound: true,
    startedAt: new Date().toISOString(),
  };
}

export function loadSave() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    return { ...defaultSave(), ...data };
  } catch {
    return null;
  }
}

export function writeSave(data) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* quota plein ou navigation privée : le jeu continue sans sauvegarde */
  }
}

export function clearSave() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

export function difficultyById(id) {
  return DIFFICULTIES.find((d) => d.id === id) || DIFFICULTIES[1];
}