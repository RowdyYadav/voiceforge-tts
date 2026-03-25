import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Toaster } from "@/components/ui/sonner";
import { Textarea } from "@/components/ui/textarea";
import {
  Activity,
  CheckCircle2,
  Download,
  Gauge,
  Loader2,
  Moon,
  Pause,
  Play,
  Square,
  Sun,
  Volume2,
  Waves,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

// ─── Types ───────────────────────────────────────────────────────────────────

type PlaybackStatus = "ready" | "playing" | "paused";
type Emotion = "calm" | "happy" | "excited" | "sad" | "angry";

interface VoicePersona {
  id: string;
  emoji: string;
  label: string;
  description: string;
  basePitch: number;
  baseRate: number;
  preferFemale: boolean;
}

interface Language {
  code: string;
  label: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const VOICES: VoicePersona[] = [
  {
    id: "boy",
    emoji: "👦",
    label: "Boy",
    description: "Young boy, energetic & natural",
    basePitch: 1.1,
    baseRate: 1.35,
    preferFemale: false,
  },
  {
    id: "man",
    emoji: "👨",
    label: "Man",
    description: "Adult male, deep & confident",
    basePitch: 0.5,
    baseRate: 0.9,
    preferFemale: false,
  },
  {
    id: "girl",
    emoji: "👧",
    label: "Girl",
    description: "Young girl, sweet & melodic",
    basePitch: 2.0,
    baseRate: 0.88,
    preferFemale: true,
  },
  {
    id: "woman",
    emoji: "👩",
    label: "Woman",
    description: "Adult female, warm & clear",
    basePitch: 1.1,
    baseRate: 0.95,
    preferFemale: true,
  },
  {
    id: "old-man",
    emoji: "👴",
    label: "Old Man",
    description: "Elderly male, slow & wise",
    basePitch: 0.35,
    baseRate: 0.65,
    preferFemale: false,
  },
  {
    id: "old-woman",
    emoji: "👵",
    label: "Old Woman",
    description: "Elderly female, gentle & slow",
    basePitch: 0.9,
    baseRate: 0.7,
    preferFemale: true,
  },
  {
    id: "child",
    emoji: "🧒",
    label: "Child",
    description: "Very young, high & playful",
    basePitch: 2.0,
    baseRate: 1.3,
    preferFemale: false,
  },
  {
    id: "robot",
    emoji: "🤖",
    label: "Robot",
    description: "Mechanical, monotone & flat",
    basePitch: 0.6,
    baseRate: 0.75,
    preferFemale: false,
  },
  {
    id: "narrator",
    emoji: "🎙️",
    label: "Narrator",
    description: "Deep male storyteller, dramatic",
    basePitch: 0.55,
    baseRate: 0.78,
    preferFemale: false,
  },
  {
    id: "whisper",
    emoji: "🤫",
    label: "Whisper",
    description: "Soft & hushed, intimate tone",
    basePitch: 1.2,
    baseRate: 0.7,
    preferFemale: true,
  },
  {
    id: "news",
    emoji: "📰",
    label: "News Anchor",
    description: "Crisp, professional & clear",
    basePitch: 0.95,
    baseRate: 1.05,
    preferFemale: false,
  },
  {
    id: "teacher",
    emoji: "👩‍🏫",
    label: "Teacher",
    description: "Calm, clear & instructive",
    basePitch: 1.05,
    baseRate: 0.88,
    preferFemale: true,
  },
];

const EMOTIONS = [
  { id: "calm", emoji: "😐", label: "Calm", pitchMod: 0, rateMod: 0 },
  { id: "happy", emoji: "😊", label: "Happy", pitchMod: 0.15, rateMod: 0.1 },
  {
    id: "excited",
    emoji: "🤩",
    label: "Excited",
    pitchMod: 0.25,
    rateMod: 0.25,
  },
  { id: "sad", emoji: "😢", label: "Sad", pitchMod: -0.2, rateMod: -0.2 },
  { id: "angry", emoji: "😡", label: "Angry", pitchMod: -0.1, rateMod: 0.2 },
];

const LANGUAGES: Language[] = [
  { code: "hi-IN", label: "Hindi (hi-IN)" },
  { code: "en-US", label: "English (en-US)" },
  { code: "en-GB", label: "English UK (en-GB)" },
  { code: "es-ES", label: "Spanish (es-ES)" },
  { code: "fr-FR", label: "French (fr-FR)" },
  { code: "de-DE", label: "German (de-DE)" },
  { code: "ar-SA", label: "Arabic (ar-SA)" },
  { code: "ja-JP", label: "Japanese (ja-JP)" },
  { code: "zh-CN", label: "Chinese (zh-CN)" },
  { code: "pt-BR", label: "Portuguese (pt-BR)" },
];

const MAX_CHARS = 5000;

// ─── Helpers ─────────────────────────────────────────────────────────────────

function pickVoice(
  voices: SpeechSynthesisVoice[],
  langCode: string,
  persona: VoicePersona,
): SpeechSynthesisVoice | null {
  const langPrefix = langCode.split("-")[0];

  let pool = voices.filter((v) => v.lang === langCode);
  if (pool.length === 0)
    pool = voices.filter((v) => v.lang.startsWith(langPrefix));
  if (pool.length === 0) pool = [...voices];
  if (pool.length === 0) return null;

  const femaleKeywords = [
    "female",
    "woman",
    "girl",
    "zira",
    "samantha",
    "victoria",
    "karen",
    "moira",
    "lekha",
    "heera",
    "kalpana",
    "veena",
    "neerja",
    "tessa",
    "allison",
    "ava",
    "lisa",
    "alice",
    "fiona",
    "amelie",
    "anna",
    "joana",
    "sara",
    "xiaoxiao",
    "aria",
    "jenny",
    "sonia",
    "natasha",
    "monica",
    "elsa",
    "isabela",
    "luciana",
    "paloma",
    "paulina",
    "meijia",
    "yuna",
    "swara",
  ];
  const maleKeywords = [
    "male",
    "man",
    "boy",
    "david",
    "daniel",
    "alex",
    "fred",
    "jorge",
    "ravi",
    "hemant",
    "tom",
    "lee",
    "oliver",
    "thomas",
    "james",
    "bruce",
    "george",
    "mark",
    "prabhat",
    "suresh",
    "mohan",
    "arjun",
    "amir",
    "mikkel",
    "christoph",
    "matteo",
    "luca",
    "martin",
    "eddy",
    "xavier",
    "nicolas",
  ];

  if (persona.preferFemale) {
    const femPool = pool.filter((v) =>
      femaleKeywords.some((k) => v.name.toLowerCase().includes(k)),
    );
    if (femPool.length > 0) {
      // Sort alphabetically and pick the LAST voice so Girl diverges from Boy
      const sorted = [...femPool].sort((a, b) => a.name.localeCompare(b.name));
      return sorted[sorted.length - 1];
    }
    // fallback: any voice not in male keywords
    const nonMale = pool.filter(
      (v) => !maleKeywords.some((k) => v.name.toLowerCase().includes(k)),
    );
    return nonMale[0] ?? pool[0];
  }

  const malePool = pool.filter((v) =>
    maleKeywords.some((k) => v.name.toLowerCase().includes(k)),
  );
  if (malePool.length > 0) {
    // Sort alphabetically and pick the FIRST voice so Boy diverges from Girl
    const sorted = [...malePool].sort((a, b) => a.name.localeCompare(b.name));
    return sorted[0];
  }
  // fallback: any voice not in female keywords
  const nonFemale = pool.filter(
    (v) => !femaleKeywords.some((k) => v.name.toLowerCase().includes(k)),
  );
  return nonFemale[0] ?? pool[0];
}

// ─── App ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const [text, setText] = useState(
    "नमस्ते! मैं VoiceForge हूं। अपना पाठ यहाँ टाइप करें और मुझे इसे आपके लिए पढ़ने दें। यह एक शक्तिशाली टेक्स्ट-टू-स्पीच अनुभव है।",
  );
  const [selectedVoice, setSelectedVoice] = useState<string>("man");
  const [selectedLang, setSelectedLang] = useState<string>("hi-IN");
  const [speed, setSpeed] = useState<number>(1);
  const [pitch, setPitch] = useState<number>(1);
  const [volume, setVolume] = useState<number>(1);
  const [status, setStatus] = useState<PlaybackStatus>("ready");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [fallbackNotice, setFallbackNotice] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [emotion, setEmotion] = useState<Emotion>("calm");

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // ── Dark mode ──────────────────────────────────────────────────────────────
  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  // ── Load voices ────────────────────────────────────────────────────────────
  useEffect(() => {
    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      if (available.length > 0) setVoices(available);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // ── Cancel ─────────────────────────────────────────────────────────────────
  const cancelSpeech = useCallback(() => {
    window.speechSynthesis.cancel();
    setStatus("ready");
  }, []);

  const handleVoiceChange = (id: string) => {
    cancelSpeech();
    setSelectedVoice(id);
  };

  const handleLangChange = (code: string) => {
    cancelSpeech();
    setSelectedLang(code);
  };

  // ── Build utterance ────────────────────────────────────────────────────────
  const buildUtterance = useCallback(
    (inputText: string) => {
      const persona = VOICES.find((v) => v.id === selectedVoice)!;
      const voice = pickVoice(voices, selectedLang, persona);

      const langPool = voices.filter(
        (v) =>
          v.lang === selectedLang ||
          v.lang.startsWith(selectedLang.split("-")[0]),
      );
      setFallbackNotice(langPool.length === 0 && voices.length > 0);

      const utter = new SpeechSynthesisUtterance(inputText);
      if (voice) utter.voice = voice;
      utter.lang = selectedLang;

      const userPitchOffset = pitch - 1;
      const em = EMOTIONS.find((e) => e.id === emotion)!;
      utter.rate = Math.min(
        Math.max((persona.baseRate + em.rateMod) * speed, 0.1),
        10,
      );
      utter.pitch = Math.min(
        Math.max(persona.basePitch + em.pitchMod + userPitchOffset * 0.4, 0),
        2,
      );

      // Whisper: lower volume
      if (persona.id === "whisper") {
        utter.volume = Math.min(volume * 0.5 + 0.1, 1);
      } else if (persona.id === "girl") {
        // Girl voice: slightly softer volume for sweetness
        utter.volume = Math.min(volume * 0.95, 1);
      } else {
        utter.volume = volume;
      }

      return utter;
    },
    [selectedVoice, selectedLang, voices, speed, pitch, volume, emotion],
  );

  // ── Playback ───────────────────────────────────────────────────────────────
  const handlePlay = useCallback(() => {
    if (!text.trim()) {
      toast.error("Please enter some text first.");
      return;
    }
    if (status === "paused") {
      window.speechSynthesis.resume();
      setStatus("playing");
      return;
    }
    window.speechSynthesis.cancel();
    const utter = buildUtterance(text);
    utter.onstart = () => setStatus("playing");
    utter.onend = () => setStatus("ready");
    utter.onerror = (e) => {
      if (e.error !== "interrupted") setStatus("ready");
    };
    utter.onpause = () => setStatus("paused");
    utter.onresume = () => setStatus("playing");
    utteranceRef.current = utter;
    window.speechSynthesis.speak(utter);
    setStatus("playing");
  }, [text, status, buildUtterance]);

  const handlePause = () => {
    if (status === "playing") {
      window.speechSynthesis.pause();
      setStatus("paused");
    }
  };

  const handleStop = () => cancelSpeech();

  // ── Download: record mic while speaking ────────────────────────────────────
  const handleDownload = useCallback(async () => {
    if (!text.trim()) {
      toast.error("Please enter some text first.");
      return;
    }
    if (isDownloading) return;

    if (!navigator.mediaDevices?.getUserMedia) {
      toast.error("Audio recording is not supported in this browser.");
      return;
    }

    try {
      setIsDownloading(true);
      toast.info(
        "Recording audio... speak will play now. Allow microphone if prompted.",
        { duration: 4000 },
      );

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "audio/ogg";

      const recorder = new MediaRecorder(stream, { mimeType });
      audioChunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        for (const t of stream.getTracks()) t.stop();
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        const ext = mimeType.includes("ogg") ? "ogg" : "webm";
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `voiceforge-${selectedVoice}-${Date.now()}.${ext}`;
        a.click();
        URL.revokeObjectURL(url);
        setIsDownloading(false);
        toast.success("Audio downloaded successfully!");
      };

      recorder.start(100);

      window.speechSynthesis.cancel();
      const utter = buildUtterance(text);
      utter.onend = () => {
        if (recorder.state === "recording") recorder.stop();
        setStatus("ready");
      };
      utter.onerror = (e) => {
        if (e.error !== "interrupted") {
          if (recorder.state === "recording") recorder.stop();
          setIsDownloading(false);
          setStatus("ready");
        }
      };
      utter.onstart = () => setStatus("playing");
      utteranceRef.current = utter;
      window.speechSynthesis.speak(utter);
      setStatus("playing");
    } catch {
      setIsDownloading(false);
      toast.error(
        "Microphone access denied. Allow microphone permission to record audio.",
      );
    }
  }, [text, isDownloading, buildUtterance, selectedVoice]);

  // ── Status label ───────────────────────────────────────────────────────────
  const statusConfig = {
    ready: {
      label: isDownloading ? "Recording..." : "Ready",
      color: isDownloading ? "text-red-500" : "text-muted-foreground",
      dot: isDownloading ? "bg-red-500 animate-pulse" : "bg-muted-foreground",
    },
    playing: {
      label: isDownloading ? "Recording & Playing..." : "Playing...",
      color: "text-primary",
      dot: "bg-primary animate-pulse",
    },
    paused: { label: "Paused", color: "text-yellow-500", dot: "bg-yellow-500" },
  }[status];

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="hero-glow absolute inset-0 pointer-events-none" />
      <Toaster richColors position="top-right" />

      {/* ── Header ── */}
      <header className="relative z-10 border-b border-border/50 backdrop-blur-sm bg-background/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg btn-blue-gradient flex items-center justify-center shadow-blue-glow">
              <Waves className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-foreground">
              Voice<span className="text-primary">Forge</span>
            </span>
          </div>
          <button
            onClick={() => setIsDark(!isDark)}
            className="w-10 h-10 rounded-lg border border-border flex items-center justify-center hover:bg-accent transition-colors"
            type="button"
            aria-label="Toggle dark mode"
          >
            <AnimatePresence mode="wait">
              {isDark ? (
                <motion.span
                  key="sun"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Sun className="w-4 h-4 text-muted-foreground" />
                </motion.span>
              ) : (
                <motion.span
                  key="moon"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Moon className="w-4 h-4 text-muted-foreground" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative z-10 pt-14 pb-10 text-center px-4">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground mb-4"
        >
          Text to{" "}
          <span
            style={{
              background:
                "linear-gradient(135deg, oklch(0.58 0.22 258), oklch(0.65 0.18 220))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Voice
          </span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-muted-foreground text-lg max-w-xl mx-auto"
        >
          12 voice personas — Boy and Girl are gender-tuned for natural sound.
          Choose a character, add emotion, and hit play.
        </motion.p>
      </section>

      {/* ── Main Panel ── */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          {/* ── Left: Text + Controls ── */}
          <div className="flex flex-col gap-5">
            <div className="rounded-xl border border-border bg-card p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-foreground">
                  Your Text
                </h2>
                <span className="text-xs text-muted-foreground">
                  {text.length} / {MAX_CHARS}
                </span>
              </div>
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))}
                placeholder="Type or paste your text here..."
                className="min-h-[180px] resize-none bg-input border-border text-foreground placeholder:text-muted-foreground text-sm leading-relaxed"
                data-ocid="text.textarea"
              />
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${statusConfig.dot}`} />
                <span className={`text-xs font-medium ${statusConfig.color}`}>
                  {statusConfig.label}
                </span>
              </div>
            </div>

            {/* Controls */}
            <div className="rounded-xl border border-border bg-card p-5 flex flex-col gap-5">
              <h2 className="text-base font-semibold text-foreground">
                Playback Controls
              </h2>
              <div className="flex flex-wrap gap-3">
                <Button
                  onClick={handlePlay}
                  disabled={status === "playing" || isDownloading}
                  className="btn-blue-gradient text-white font-semibold px-6 shadow-blue-glow hover:opacity-90 transition-opacity disabled:opacity-50"
                  data-ocid="playback.primary_button"
                >
                  <Play className="w-4 h-4 mr-2" />
                  {status === "paused" ? "Resume" : "Play"}
                </Button>
                <Button
                  variant="secondary"
                  onClick={handlePause}
                  disabled={status !== "playing" || isDownloading}
                  className="px-5 disabled:opacity-40"
                  data-ocid="playback.secondary_button"
                >
                  <Pause className="w-4 h-4 mr-2" />
                  Pause
                </Button>
                <Button
                  variant="secondary"
                  onClick={handleStop}
                  disabled={status === "ready" && !isDownloading}
                  className="px-5 disabled:opacity-40"
                  data-ocid="playback.cancel_button"
                >
                  <Square className="w-4 h-4 mr-2" />
                  Stop
                </Button>
                <Button
                  variant="outline"
                  onClick={handleDownload}
                  disabled={isDownloading || status === "playing"}
                  className="px-5 disabled:opacity-50"
                  data-ocid="playback.upload_button"
                >
                  {isDownloading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Recording...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </>
                  )}
                </Button>
              </div>
              {isDownloading && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-xs text-red-400"
                  data-ocid="playback.loading_state"
                >
                  🔴 Recording in progress... audio will download when speech
                  ends.
                </motion.p>
              )}

              {/* Sliders */}
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Gauge className="w-4 h-4" />
                      <span>Speed</span>
                    </div>
                    <span className="text-sm font-semibold text-foreground">
                      {speed.toFixed(1)}x
                    </span>
                  </div>
                  <Slider
                    min={0.5}
                    max={2}
                    step={0.1}
                    value={[speed]}
                    onValueChange={([v]) => setSpeed(v)}
                    className="slider-accent"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>0.5x</span>
                    <span>2x</span>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Activity className="w-4 h-4" />
                      <span>Pitch</span>
                    </div>
                    <span className="text-sm font-semibold text-foreground">
                      {pitch > 1
                        ? `+${(pitch - 1).toFixed(1)}`
                        : pitch < 1
                          ? (pitch - 1).toFixed(1)
                          : "0"}
                    </span>
                  </div>
                  <Slider
                    min={0}
                    max={2}
                    step={0.1}
                    value={[pitch]}
                    onValueChange={([v]) => setPitch(v)}
                    className="slider-accent"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Low</span>
                    <span>High</span>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Volume2 className="w-4 h-4" />
                      <span>Volume</span>
                    </div>
                    <span className="text-sm font-semibold text-foreground">
                      {Math.round(volume * 100)}%
                    </span>
                  </div>
                  <Slider
                    min={0}
                    max={1}
                    step={0.01}
                    value={[volume]}
                    onValueChange={([v]) => setVolume(v)}
                    className="slider-accent"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>0%</span>
                    <span>100%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Right: Emotion, Voice & Language ── */}
          <div className="flex flex-col gap-5">
            {/* Language */}
            <div className="rounded-xl border border-border bg-card p-5">
              <h2 className="text-base font-semibold text-foreground mb-3">
                Language
              </h2>
              <Select value={selectedLang} onValueChange={handleLangChange}>
                <SelectTrigger
                  className="bg-input border-border text-foreground"
                  data-ocid="language.select"
                >
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {LANGUAGES.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code}>
                      {lang.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fallbackNotice && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 text-xs text-yellow-500"
                >
                  ⚠️ No voices found for this language — using a fallback voice.
                </motion.p>
              )}
            </div>

            {/* Emotion */}
            <div className="rounded-xl border border-border bg-card p-5 flex flex-col gap-3">
              <h2 className="text-base font-semibold text-foreground">
                Emotion
              </h2>
              <div
                className="flex flex-wrap gap-2"
                role="radiogroup"
                aria-label="Emotion selection"
              >
                {EMOTIONS.map((em) => {
                  const isSelected = emotion === em.id;
                  return (
                    <button
                      key={em.id}
                      type="button"
                      onClick={() => setEmotion(em.id as Emotion)}
                      data-ocid="emotion.toggle"
                      className={[
                        "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border transition-all",
                        isSelected
                          ? "border-primary bg-primary/10 text-foreground shadow-sm"
                          : "border-border bg-secondary/30 text-muted-foreground hover:border-primary/50 hover:bg-secondary/50",
                      ].join(" ")}
                    >
                      <span>{em.emoji}</span>
                      <span>{em.label}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-muted-foreground">
                Emotion shifts pitch &amp; speed to express different feelings.
              </p>
            </div>

            {/* Voice Selection */}
            <div className="rounded-xl border border-border bg-card p-5 flex flex-col gap-4">
              <h2 className="text-base font-semibold text-foreground">
                Select Voice{" "}
                <span className="text-xs text-muted-foreground font-normal ml-1">
                  ({VOICES.length} characters)
                </span>
              </h2>
              <div
                className="grid grid-cols-2 sm:grid-cols-3 gap-3"
                role="radiogroup"
                aria-label="Voice selection"
              >
                {VOICES.map((persona, i) => {
                  const isSelected = selectedVoice === persona.id;
                  return (
                    <motion.button
                      key={persona.id}
                      onClick={() => handleVoiceChange(persona.id)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      data-ocid={`voice.item.${i + 1}`}
                      className={[
                        "relative rounded-xl border p-3 text-left transition-all cursor-pointer",
                        "flex flex-col gap-1",
                        isSelected
                          ? "border-primary bg-primary/10 shadow-blue-glow"
                          : "border-border bg-secondary/30 hover:border-primary/50 hover:bg-secondary/50",
                      ].join(" ")}
                    >
                      {isSelected && (
                        <span className="absolute top-1.5 right-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                        </span>
                      )}
                      <span className="text-xl leading-none">
                        {persona.emoji}
                      </span>
                      <span className="text-xs font-semibold text-foreground mt-0.5">
                        {persona.label}
                      </span>
                      <span className="text-[10px] text-muted-foreground leading-snug">
                        {persona.description}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card/50 p-5">
              <h3 className="text-sm font-semibold text-foreground mb-2">
                💡 Tips
              </h3>
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                <li>• Voice availability depends on your browser and OS.</li>
                <li>
                  • Hindi voices may require installing the language pack on
                  your system.
                </li>
                <li>
                  • <strong className="text-foreground">Download</strong>{" "}
                  records audio via your microphone while speech plays — allow
                  mic access when prompted.
                </li>
                <li>
                  • Use the <strong className="text-foreground">Emotion</strong>{" "}
                  selector to add feeling to any voice.
                </li>
                <li>• Whisper voice uses lower volume for a hushed effect.</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </main>

      <footer className="relative z-10 border-t border-border/50 py-6 text-center">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
