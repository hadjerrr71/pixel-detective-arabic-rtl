// صوت الشخصيات: قراءة عربية عبر المتصفح.
import { audio } from "./audio";

let current = null;

export function stopSpeech() {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  current = null;
}

export function speak(text) {
  if (!text || typeof window === "undefined" || !window.speechSynthesis) return;
  if (!audio.enabled) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = synth.getVoices() || [];
  const arabic = voices.find((voice) => /^ar/i.test(voice.lang));
  if (arabic) utterance.voice = arabic;
  utterance.lang = arabic ? arabic.lang : "ar-SA";
  utterance.rate = 1;
  utterance.pitch = 1;
  current = utterance;
  synth.speak(utterance);
}

export function isSpeaking() {
  return Boolean(current);
}