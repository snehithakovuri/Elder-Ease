// Web Speech API helpers for voice input/output

let speechQueue: Array<{ text: string; lang: string }> = [];
let isSpeaking = false;
let queuedOnEnd: (() => void) | null = null;

function getVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length) {
      resolve(voices);
      return;
    }

    const handler = () => {
      const v = window.speechSynthesis.getVoices();
      if (v.length) {
        window.speechSynthesis.removeEventListener("voiceschanged", handler);
        resolve(v);
      }
    };

    window.speechSynthesis.addEventListener("voiceschanged", handler);
    // Fallback: resolve after a short delay if voices never appear.
    setTimeout(() => resolve(window.speechSynthesis.getVoices()), 500);
  });
}

function playNext() {
  const next = speechQueue.shift();
  if (!next) {
    isSpeaking = false;
    if (queuedOnEnd) {
      queuedOnEnd();
      queuedOnEnd = null;
    }
    return;
  }

  isSpeaking = true;

  const [lang, rawGender] = next.lang.split("|");
  const isVoiceGender = (value: string): value is VoiceGender =>
    value === "default" || value === "female" || value === "male";
  const gender = isVoiceGender(rawGender) ? rawGender : "default";

  const utterance = new SpeechSynthesisUtterance(next.text);
  utterance.rate = 0.85;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;
  utterance.lang = lang;

  getVoices().then((voices) => {
    const preferred =
      voices.find((v) => v.lang.toLowerCase().startsWith(lang.toLowerCase()) && voiceMatchesGender(v, gender)) ||
      voices.find((v) => v.lang.toLowerCase().startsWith("en") && voiceMatchesGender(v, gender)) ||
      voices.find((v) => voiceMatchesGender(v, gender)) ||
      voices[0];

    if (preferred) {
      utterance.voice = preferred;
    }

    utterance.onend = () => {
      playNext();
    };

    window.speechSynthesis.speak(utterance);
  });
}

export type VoiceGender = "default" | "female" | "male";

function voiceMatchesGender(voice: SpeechSynthesisVoice, gender: VoiceGender) {
  if (gender === "default") return true;
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();
  const femaleHints = ["female", "woman", "girl", "frau", "madame", "sara", "kendra", "emma", "zira", "alloyed", "gina", "lucia", "sabina", "alena"];
  const maleHints = ["male", "man", "boy", "david", "matthew", "john", "kevin", "alex", "roger", "carlos", "daniel", "liam"];

  const matchesFemale = femaleHints.some((hint) => name.includes(hint) || lang.includes(hint));
  const matchesMale = maleHints.some((hint) => name.includes(hint) || lang.includes(hint));

  if (gender === "female") return matchesFemale;
  if (gender === "male") return matchesMale;
  return true;
}

export function speak(text: string, lang: string = "en", gender: VoiceGender = "default", onEnd?: () => void) {
  if (!('speechSynthesis' in window)) return;

  // Add to queue, speak sequentially
  speechQueue.push({ text, lang: `${lang}|${gender}` });
  if (onEnd) {
    queuedOnEnd = onEnd;
  }

  if (!isSpeaking) {
    playNext();
  }
}

export function stopSpeaking() {
  if (!('speechSynthesis' in window)) return;

  speechQueue = [];
  queuedOnEnd = null;
  isSpeaking = false;
  window.speechSynthesis.cancel();
}

export function startListening(
  onResult: (text: string) => void,
  onEnd?: () => void,
  onError?: (error: string) => void,
  lang: string = "en-IN",
): (() => void) | null {
  type SpeechRecognitionConstructor = new () => SpeechRecognition;
  const { SpeechRecognition, webkitSpeechRecognition } = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };

  const RecognitionConstructor = SpeechRecognition || webkitSpeechRecognition;
  if (!RecognitionConstructor) {
    onError?.('Speech recognition is not supported in this browser');
    return null;
  }

  const recognition = new RecognitionConstructor();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = lang;

  recognition.onresult = (event: SpeechRecognitionEvent) => {
    const text = event.results[0][0].transcript;
    onResult(text);
  };

  recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
    onError?.(event.error);
  };

  recognition.onend = () => {
    onEnd?.();
  };

  recognition.start();

  return () => recognition.stop();
}

