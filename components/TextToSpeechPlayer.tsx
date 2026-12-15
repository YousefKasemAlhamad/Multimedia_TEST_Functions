"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

type PlaybackStatus = "idle" | "playing" | "paused";

const emptySubscribe = () => () => {};
const getClientSpeechSupport = () =>
  typeof window !== "undefined" &&
  "speechSynthesis" in window &&
  typeof window.SpeechSynthesisUtterance !== "undefined";
const getServerSpeechSupport = () => true;

interface TextToSpeechPlayerProps {
  paragraphs: readonly string[];
  onActiveParagraphChange?: (index: number | null) => void;
}

const SPEED_OPTIONS = [
  { label: "0.75x", value: 0.75 },
  { label: "1x", value: 1 },
  { label: "1.25x", value: 1.25 },
  { label: "1.5x", value: 1.5 },
] as const;

// Ordered from warmest/most natural neural storytelling voices to standard system female voices
const PREFERRED_FEMALE_VOICE_TIERS: readonly RegExp[] = [
  /\bava\b.*\b(multilingual|natural|online|enhanced|premium)\b|\bava\b/i,
  /\bemma\b.*\b(multilingual|natural|online|enhanced|premium)\b|\bemma\b/i,
  /\baria\b.*\b(natural|online|neural)\b|\baria\b/i,
  /\bjenny\b.*\b(natural|online|neural)\b|\bjenny\b/i,
  /\bsonia\b.*\b(natural|online|neural)\b|\bsonia\b/i,
  /\blibby\b.*\b(natural|online|neural)\b|\blibby\b/i,
  /google uk english female/i,
  /google us english/i,
  /\bsamantha\b.*\b(enhanced|premium)\b|\bsamantha\b/i,
  /\bserena\b.*\b(enhanced|premium)\b|\bserena\b/i,
  /\bkate\b.*\b(enhanced|premium)\b|\bkate\b/i,
  /\b(ana|natasha|clara|victoria|karen|moira|tessa|fiona|allison|martha|zoe)\b/i,
  /\bhazel\b/i,
  /\bsusan\b/i,
  /\bzira\b/i,
  /\b(female|woman)\b/i,
];

// Ordered from warmest/most natural male voices to standard system male voices
const PREFERRED_MALE_VOICE_TIERS: readonly RegExp[] = [
  /\bandrew\b.*\b(multilingual|natural|online|enhanced|premium)\b|\bandrew\b/i,
  /\bbrian\b.*\b(multilingual|natural|online|enhanced|premium)\b|\bbrian\b/i,
  /\bryan\b.*\b(natural|online|neural)\b|\bryan\b/i,
  /\bguy\b.*\b(natural|online|neural)\b|\bguy\b/i,
  /google uk english male/i,
  /\bdaniel\b.*\b(enhanced|premium)\b|\bdaniel\b/i,
  /\boliver\b|\barthur\b/i,
  /\bgeorge\b/i,
  /\bmark\b/i,
  /\bdavid\b/i,
  /\b(christopher|eric|roger|thomas|steffan|aaron|james|richard|liam|william|male)\b/i,
];

const MALE_VOICE_PATTERN =
  /\b(male|david|mark|george|daniel|ryan|guy|andrew|brian|steffan|christopher|eric|roger|thomas|oliver|arthur|rishi|aaron|james|richard|liam|william|alex)\b/i;

const NOVELTY_ROBOT_PATTERN =
  /\b(bad news|bahh|bells|boing|bubbles|cellos|good news|grandma|grandpa|jester|junior|organ|superstar|trinoids|whisper|wobble|zarvox|albert|eddy|fred|ralph|reed|rocko)\b/i;

const ANDROID_MALE_CODE_PATTERN =
  /(?:^|[-_])(rjs|tpd|iom|iol|gbb|gbg|tpf|aud)(?:[-_]|$)/i;

const ANDROID_FEMALE_CODE_PATTERN =
  /(?:^|[-_])(sfg|iob|tpc|gba|gbd|aua|aub|cab|ahp|sfc)(?:[-_]|$)/i;

const NATURAL_VOICE_PATTERN =
  /\b(natural|neural|online|multilingual|enhanced|premium|google)\b/i;

type VoiceGender = "female" | "male";

function isMaleVoice(name: string): boolean {
  return (
    (MALE_VOICE_PATTERN.test(name) && !/\bfemale\b/i.test(name)) ||
    ANDROID_MALE_CODE_PATTERN.test(name)
  );
}

function getVoiceFamilyKey(voice: SpeechSynthesisVoice): string {
  const cleaned = voice.name
    .toLowerCase()
    .replace(/\b(microsoft|google|apple)\b/g, " ")
    .replace(
      /\b(multilingual|online|natural|neural|enhanced|premium|compact|desktop|mobile|v\d+)\b/g,
      " "
    )
    .replace(/\([^)]*\)/g, " ")
    .replace(
      /\b(english|united states|united kingdom|great britain|australia|canada|india|ireland)\b/g,
      " "
    )
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

  if (!cleaned) {
    return voice.lang.toLowerCase();
  }
  return cleaned;
}

function scoreVoiceForGender(
  voice: SpeechSynthesisVoice,
  gender: VoiceGender
): number {
  const name = voice.name;
  let score = 0;

  const tiers =
    gender === "female"
      ? PREFERRED_FEMALE_VOICE_TIERS
      : PREFERRED_MALE_VOICE_TIERS;

  const tierIndex = tiers.findIndex((pattern) => pattern.test(name));
  if (tierIndex !== -1) {
    score += 1000 - tierIndex * 35;
  }

  if (gender === "female" && ANDROID_FEMALE_CODE_PATTERN.test(name)) {
    score += 300;
  }
  if (gender === "male" && ANDROID_MALE_CODE_PATTERN.test(name)) {
    score += 300;
  }
  if (NATURAL_VOICE_PATTERN.test(name)) score += 120;
  if (voice.lang === "en-US" || voice.lang === "en-GB") score += 15;

  return score;
}

interface NarratorVoiceOption {
  id: string;
  voice: SpeechSynthesisVoice | null;
  lang: string;
  displayName: string;
  gender: VoiceGender;
  toneLabel?: string;
  region: string;
  isNatural: boolean;
  pitch: number;
  rateMultiplier: number;
}

const KNOWN_WOMAN_NAMES = [
  "Ava",
  "Emma",
  "Aria",
  "Jenny",
  "Sonia",
  "Libby",
  "Ana",
  "Natasha",
  "Clara",
  "Samantha",
  "Serena",
  "Kate",
  "Victoria",
  "Karen",
  "Moira",
  "Tessa",
  "Fiona",
  "Allison",
  "Hazel",
  "Susan",
  "Zira",
  "Martha",
  "Zoe",
  "Nicky",
  "Shelley",
  "Sandy",
  "Kathy",
] as const;

const KNOWN_MAN_NAMES = [
  "Andrew",
  "Brian",
  "Ryan",
  "Guy",
  "Daniel",
  "Oliver",
  "Arthur",
  "George",
  "Mark",
  "David",
  "Christopher",
  "Eric",
  "Roger",
  "Thomas",
  "Steffan",
  "Aaron",
  "James",
  "Richard",
  "Liam",
  "William",
  "Alex",
] as const;

const CURATED_WOMAN_NAMES = [
  "Layla",
  "Sophia",
  "Elena",
  "Nadia",
  "Maya",
  "Amira",
  "Grace",
  "Lina",
] as const;

const CURATED_MAN_NAMES = [
  "Tariq",
  "Adam",
  "Kareem",
  "Noah",
  "Zaid",
  "Sami",
] as const;

function getRegionBadge(lang: string): string {
  const parts = lang.split(/[-_]/);
  if (parts.length > 1 && parts[1]) {
    const code = parts[1].toUpperCase();
    return code === "GB" ? "UK" : code;
  }
  return "EN";
}

function claimNextUnusedName(
  usedNames: Set<string>,
  candidates: readonly string[],
  preferred?: string
): string {
  if (preferred && !usedNames.has(preferred)) {
    usedNames.add(preferred);
    return preferred;
  }
  for (const name of candidates) {
    if (!usedNames.has(name)) {
      usedNames.add(name);
      return name;
    }
  }
  const fallback = `Guide ${usedNames.size + 1}`;
  usedNames.add(fallback);
  return fallback;
}

function dedupeDistinctVoices(
  voices: SpeechSynthesisVoice[],
  gender: VoiceGender,
  maxCount: number
): SpeechSynthesisVoice[] {
  const sorted = [...voices].sort(
    (a, b) => scoreVoiceForGender(b, gender) - scoreVoiceForGender(a, gender)
  );

  const selected: SpeechSynthesisVoice[] = [];
  const seenFamilies = new Set<string>();
  const seenURIs = new Set<string>();

  for (const voice of sorted) {
    if (seenURIs.has(voice.voiceURI)) continue;
    const family = getVoiceFamilyKey(voice);
    if (seenFamilies.has(family)) continue;

    seenURIs.add(voice.voiceURI);
    seenFamilies.add(family);
    selected.push(voice);

    if (selected.length >= maxCount) break;
  }

  return selected;
}

function resolveDisplayName(
  voice: SpeechSynthesisVoice,
  gender: VoiceGender,
  usedNames: Set<string>
): string {
  const knownList = gender === "female" ? KNOWN_WOMAN_NAMES : KNOWN_MAN_NAMES;
  const fallbackList =
    gender === "female" ? CURATED_WOMAN_NAMES : CURATED_MAN_NAMES;

  for (const candidate of knownList) {
    const pattern = new RegExp(`\\b${candidate}\\b`, "i");
    if (pattern.test(voice.name) && !usedNames.has(candidate)) {
      usedNames.add(candidate);
      return candidate;
    }
  }

  return claimNextUnusedName(usedNames, fallbackList);
}

const SOFT_FEMALE_VOICE_PRIORITY =
  /\b(serena|emma|sonia|moira|jenny|ava|hazel|samantha)\b|google uk english female/i;

function pickSoftestFemaleBaseVoice(
  females: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  if (!females.length) return null;
  const preferred = females.find((v) =>
    SOFT_FEMALE_VOICE_PRIORITY.test(v.name)
  );
  return preferred ?? females[0];
}

function buildNarratorVoiceOptions(
  systemVoices: SpeechSynthesisVoice[]
): NarratorVoiceOption[] {
  const englishClean = systemVoices.filter(
    (v) =>
      typeof v.lang === "string" &&
      typeof v.name === "string" &&
      v.lang.toLowerCase().startsWith("en") &&
      !NOVELTY_ROBOT_PATTERN.test(v.name)
  );

  const rawFemales = englishClean.filter((v) => !isMaleVoice(v.name));
  const rawMales = englishClean.filter((v) => isMaleVoice(v.name));

  // Keep up to 2 genuinely distinct female voices and up to 2 genuinely distinct male voices
  const distinctFemales = dedupeDistinctVoices(rawFemales, "female", 2);
  const distinctMales = dedupeDistinctVoices(rawMales, "male", 2);

  const usedNames = new Set<string>();
  const options: NarratorVoiceOption[] = [];

  for (const voice of distinctFemales) {
    options.push({
      id: voice.voiceURI,
      voice,
      lang: voice.lang || "en-US",
      displayName: resolveDisplayName(voice, "female", usedNames),
      gender: "female",
      region: getRegionBadge(voice.lang),
      isNatural: NATURAL_VOICE_PATTERN.test(voice.name),
      pitch: 1,
      rateMultiplier: 1,
    });
  }

  // Fallback female voice if device hasn't populated voices yet (iOS/Android initial load)
  if (options.length === 0) {
    options.push({
      id: "default-female",
      voice: null,
      lang: "en-US",
      displayName: claimNextUnusedName(usedNames, CURATED_WOMAN_NAMES, "Layla"),
      gender: "female",
      region: "US",
      isNatural: false,
      pitch: 1.04,
      rateMultiplier: 1,
    });
  }

  // Dedicated soft, gentle & melodious female storyteller voice
  const softBaseVoice = pickSoftestFemaleBaseVoice(
    distinctFemales.length > 0 ? distinctFemales : rawFemales
  );
  const softLang = softBaseVoice?.lang || "en-GB";
  options.push({
    id: "soft-female",
    voice: softBaseVoice,
    lang: softLang,
    displayName: claimNextUnusedName(usedNames, CURATED_WOMAN_NAMES, "Nadia"),
    gender: "female",
    toneLabel: "Soft",
    region: getRegionBadge(softLang),
    isNatural: softBaseVoice
      ? NATURAL_VOICE_PATTERN.test(softBaseVoice.name)
      : false,
    pitch: 1.07,
    rateMultiplier: 0.89,
  });

  for (const voice of distinctMales) {
    options.push({
      id: voice.voiceURI,
      voice,
      lang: voice.lang || "en-US",
      displayName: resolveDisplayName(voice, "male", usedNames),
      gender: "male",
      region: getRegionBadge(voice.lang),
      isNatural: NATURAL_VOICE_PATTERN.test(voice.name),
      pitch: 1,
      rateMultiplier: 1,
    });
  }

  // Ensure at least 1 male voice is always present even on devices with 0 male system voices
  if (distinctMales.length === 0) {
    const baseLang = distinctFemales[0]?.lang === "en-GB" ? "en-US" : "en-GB";
    options.push({
      id: "default-male",
      voice: null,
      lang: baseLang,
      displayName: claimNextUnusedName(usedNames, CURATED_MAN_NAMES, "Tariq"),
      gender: "male",
      region: getRegionBadge(baseLang),
      isNatural: false,
      pitch: 0.78,
      rateMultiplier: 0.96,
    });
  }

  return options;
}

function snapToWordStart(text: string, approxIndex: number): number {
  const clamped = Math.max(0, Math.min(approxIndex, text.length));
  if (clamped === 0 || clamped >= text.length) return clamped;

  let idx = clamped;
  while (idx > 0 && !/\s/.test(text[idx - 1])) {
    idx -= 1;
  }
  return idx;
}

export function TextToSpeechPlayer({
  paragraphs,
  onActiveParagraphChange,
}: TextToSpeechPlayerProps) {
  const isSupported = useSyncExternalStore(
    emptySubscribe,
    getClientSpeechSupport,
    getServerSpeechSupport
  );
  const [status, setStatus] = useState<PlaybackStatus>("idle");
  const [rate, setRate] = useState<number>(1);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [voiceOptions, setVoiceOptions] = useState<NarratorVoiceOption[]>(() =>
    buildNarratorVoiceOptions([])
  );
  const [selectedVoiceId, setSelectedVoiceId] =
    useState<string>("default-female");
  const [voiceMenuOpen, setVoiceMenuOpen] = useState<boolean>(false);

  const statusRef = useRef<PlaybackStatus>("idle");
  const rateRef = useRef<number>(1);
  const sessionIdRef = useRef<number>(0);
  const voiceOptionsRef = useRef<NarratorVoiceOption[]>(voiceOptions);
  const selectedVoiceIdRef = useRef<string>("default-female");
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const voiceMenuRef = useRef<HTMLDivElement | null>(null);
  const currentIndexRef = useRef<number>(0);
  const resumeCharOffsetRef = useRef<number>(0);
  const utteranceBaseOffsetRef = useRef<number>(0);
  const utteranceStartTimeRef = useRef<number | null>(null);
  const hasBoundaryRef = useRef<boolean>(false);

  const syncStatus = useCallback(
    (nextStatus: PlaybackStatus, activeIdx: number | null) => {
      statusRef.current = nextStatus;
      setStatus(nextStatus);
      onActiveParagraphChange?.(activeIdx);
    },
    [onActiveParagraphChange]
  );

  // Initialize browser SpeechSynthesis voice loading (with iOS/Android async fallback polling)
  useEffect(() => {
    if (!isSupported) return;

    const synth = window.speechSynthesis;

    const loadVoices = () => {
      const available = synth.getVoices();
      const options = buildNarratorVoiceOptions(available);
      voiceOptionsRef.current = options;
      setVoiceOptions(options);

      if (options.length > 0) {
        const currentId = selectedVoiceIdRef.current;
        const stillExists = options.some((opt) => opt.id === currentId);
        // Upgrade initial placeholder "default-female" once real system voices load
        if (!currentId || currentId === "default-female" || !stillExists) {
          selectedVoiceIdRef.current = options[0].id;
          setSelectedVoiceId(options[0].id);
        }
      }
    };

    loadVoices();
    synth.addEventListener?.("voiceschanged", loadVoices);

    // Some Android & iOS browsers populate getVoices() shortly after mount without firing voiceschanged
    const poll1 = window.setTimeout(loadVoices, 250);
    const poll2 = window.setTimeout(loadVoices, 900);

    const handleBeforeUnload = () => {
      synth.cancel();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.clearTimeout(poll1);
      window.clearTimeout(poll2);
      sessionIdRef.current += 1;
      activeUtteranceRef.current = null;
      synth.cancel();
      synth.removeEventListener?.("voiceschanged", loadVoices);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isSupported]);

  // Close custom voice selector menu on outside touch/click or Escape
  useEffect(() => {
    if (!voiceMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        voiceMenuRef.current &&
        !voiceMenuRef.current.contains(event.target as Node)
      ) {
        setVoiceMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setVoiceMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [voiceMenuOpen]);

  const speakFromIndex = useCallback(
    (startIndex: number, playbackRate: number, startCharOffset = 0) => {
      if (!isSupported) return;

      const synth = window.speechSynthesis;
      sessionIdRef.current += 1;
      const activeSessionId = sessionIdRef.current;

      // Refresh voices on user tap (essential on iOS Safari where voices may unlock on interaction)
      const latestSystemVoices = synth.getVoices();
      if (latestSystemVoices.length > 0) {
        const refreshed = buildNarratorVoiceOptions(latestSystemVoices);
        voiceOptionsRef.current = refreshed;
        setVoiceOptions(refreshed);
      }

      // Only cancel when speech is actually queued/active to avoid iOS Safari silent-drop bug
      if (synth.speaking || synth.pending) {
        synth.cancel();
      }

      const speakParagraph = (index: number, charOffset: number) => {
        if (sessionIdRef.current !== activeSessionId) return;

        if (index >= paragraphs.length) {
          activeUtteranceRef.current = null;
          currentIndexRef.current = 0;
          resumeCharOffsetRef.current = 0;
          setCurrentIndex(0);
          syncStatus("idle", null);
          return;
        }

        const fullParagraph = paragraphs[index];
        const rawSlice = fullParagraph.slice(charOffset);
        const textToSpeak = rawSlice.trimStart();

        if (!textToSpeak) {
          speakParagraph(index + 1, 0);
          return;
        }

        const baseOffset = fullParagraph.length - textToSpeak.length;
        currentIndexRef.current = index;
        utteranceBaseOffsetRef.current = baseOffset;
        resumeCharOffsetRef.current = baseOffset;
        utteranceStartTimeRef.current = null;
        hasBoundaryRef.current = false;

        const optionsPool = voiceOptionsRef.current;
        const chosenOption =
          optionsPool.find((opt) => opt.id === selectedVoiceIdRef.current) ??
          optionsPool[0];

        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        const targetRate = Math.min(
          2,
          Math.max(0.5, playbackRate * (chosenOption?.rateMultiplier ?? 1))
        );
        const targetPitch = Math.min(
          2,
          Math.max(0.5, chosenOption?.pitch ?? 1)
        );

        utterance.rate = targetRate;
        utterance.pitch = targetPitch;
        utterance.lang = chosenOption?.lang || "en-US";
        if (chosenOption?.voice) {
          utterance.voice = chosenOption.voice;
        }

        // Keep strong ref to prevent iOS Safari from garbage-collecting the utterance mid-speech
        activeUtteranceRef.current = utterance;

        utterance.onstart = () => {
          if (sessionIdRef.current !== activeSessionId) return;
          utteranceStartTimeRef.current = Date.now();
          setCurrentIndex(index);
          syncStatus("playing", index);
        };

        utterance.onboundary = (event) => {
          if (sessionIdRef.current !== activeSessionId) return;
          if (typeof event.charIndex === "number") {
            hasBoundaryRef.current = true;
            resumeCharOffsetRef.current = baseOffset + event.charIndex;
          }
        };

        utterance.onend = () => {
          if (sessionIdRef.current !== activeSessionId) return;
          resumeCharOffsetRef.current = 0;
          speakParagraph(index + 1, 0);
        };

        utterance.onerror = (event) => {
          if (sessionIdRef.current !== activeSessionId) return;
          // Ignore intentional cancellations triggered by pause/stop/restart
          if (event.error === "canceled" || event.error === "interrupted") {
            return;
          }
          activeUtteranceRef.current = null;
          currentIndexRef.current = 0;
          resumeCharOffsetRef.current = 0;
          setCurrentIndex(0);
          syncStatus("idle", null);
        };

        setCurrentIndex(index);
        syncStatus("playing", index);
        synth.speak(utterance);
      };

      speakParagraph(startIndex, startCharOffset);
    },
    [isSupported, paragraphs, syncStatus]
  );

  const handleListen = () => {
    resumeCharOffsetRef.current = 0;
    speakFromIndex(0, rateRef.current, 0);
  };

  const handlePause = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (statusRef.current === "playing") {
      // Cancel immediately for instant silence (native pause() buffers several seconds on Windows/Chromium)
      sessionIdRef.current += 1;
      activeUtteranceRef.current = null;

      if (!hasBoundaryRef.current && utteranceStartTimeRef.current !== null) {
        const elapsedSeconds =
          (Date.now() - utteranceStartTimeRef.current) / 1000;
        const approxChars = Math.floor(elapsedSeconds * 12.5 * rateRef.current);
        const paragraphText = paragraphs[currentIndexRef.current] ?? "";
        resumeCharOffsetRef.current = snapToWordStart(
          paragraphText,
          utteranceBaseOffsetRef.current + approxChars
        );
      }

      window.speechSynthesis.cancel();
      syncStatus("paused", currentIndexRef.current);
    }
  };

  const handleResume = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (statusRef.current === "paused") {
      speakFromIndex(
        currentIndexRef.current,
        rateRef.current,
        resumeCharOffsetRef.current
      );
    }
  };

  const handleStop = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    sessionIdRef.current += 1;
    activeUtteranceRef.current = null;
    currentIndexRef.current = 0;
    resumeCharOffsetRef.current = 0;
    window.speechSynthesis.cancel();
    setCurrentIndex(0);
    syncStatus("idle", null);
  };

  const handleRateChange = (nextRate: number) => {
    rateRef.current = nextRate;
    setRate(nextRate);

    // Apply speed immediately if currently playing
    if (statusRef.current === "playing") {
      speakFromIndex(
        currentIndexRef.current,
        nextRate,
        resumeCharOffsetRef.current
      );
    }
  };

  const handleVoiceChange = (nextVoiceId: string) => {
    selectedVoiceIdRef.current = nextVoiceId;
    setSelectedVoiceId(nextVoiceId);
    setVoiceMenuOpen(false);

    if (statusRef.current === "playing") {
      speakFromIndex(
        currentIndexRef.current,
        rateRef.current,
        resumeCharOffsetRef.current
      );
    }
  };

  const activeVoiceOption =
    voiceOptions.find((opt) => opt.id === selectedVoiceId) ??
    voiceOptions[0] ??
    null;

  const isPlaying = status === "playing";
  const isPaused = status === "paused";
  const isActive = isPlaying || isPaused;

  return (
    <div
      className="rounded-2xl sm:rounded-3xl border border-[#D49A58]/35 bg-gradient-to-br from-[#FBF6F0] via-[#F4EAE0] to-[#EFE0D0] p-4 sm:p-7 shadow-lg shadow-[#5A382A]/8"
      aria-label="Petra Audio Guide Controls"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        {/* Left: Title & live audio indicator */}
        <div className="flex items-start gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-colors duration-300 ${
              isPlaying
                ? "bg-[#B85038] text-[#FBF6F0] shadow-md shadow-[#B85038]/30"
                : "bg-[#23140F] text-[#E6B87D]"
            }`}
          >
            {isPlaying ? (
              <div
                className="flex items-end gap-1 h-5"
                aria-hidden="true"
              >
                <span className="w-1 h-full rounded-full bg-[#FBF6F0] origin-bottom animate-eq-1" />
                <span className="w-1 h-full rounded-full bg-[#FBF6F0] origin-bottom animate-eq-2" />
                <span className="w-1 h-full rounded-full bg-[#FBF6F0] origin-bottom animate-eq-3" />
                <span className="w-1 h-full rounded-full bg-[#FBF6F0] origin-bottom animate-eq-4" />
              </div>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-6 w-6"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M11 5L6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"
                />
              </svg>
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="font-serif text-xl font-semibold text-[#23140F]">
                Audio Guide
              </h3>

              {isPlaying && (
                <span
                  role="status"
                  aria-live="polite"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#B85038]/15 px-3 py-0.5 text-xs font-semibold text-[#9A3D28]"
                >
                  <span className="h-2 w-2 rounded-full bg-[#B85038] animate-ping" />
                  Playing ({currentIndex + 1}/{paragraphs.length})
                </span>
              )}

              {isPaused && (
                <span
                  role="status"
                  aria-live="polite"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#D49A58]/25 px-3 py-0.5 text-xs font-semibold text-[#6F4618]"
                >
                  <span className="h-2 w-2 rounded-full bg-[#B57B32]" />
                  Paused ({currentIndex + 1}/{paragraphs.length})
                </span>
              )}
            </div>

            <p className="mt-1 text-xs sm:text-sm text-[#5A382A]">
              {!isSupported
                ? "Your browser does not support the Web Speech Synthesis API."
                : activeVoiceOption
                ? `Narrated by ${activeVoiceOption.displayName} · English Audio Guide`
                : "Listen to the full English description"}
            </p>
          </div>
        </div>

        {/* Right: Primary playback controls */}
        {isSupported && (
          <div className="flex w-full md:w-auto flex-wrap items-center gap-2.5">
            {!isActive ? (
              <button
                type="button"
                onClick={handleListen}
                className="inline-flex w-full md:w-auto items-center justify-center gap-2.5 rounded-full bg-[#B85038] px-6 py-3 text-sm font-semibold text-[#FBF6F0] shadow-md shadow-[#B85038]/25 transition-all duration-200 hover:bg-[#9A3D28] hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85038] cursor-pointer"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M11 5L6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 0 1 0 7.07"
                  />
                </svg>
                <span>Listen to Description</span>
              </button>
            ) : (
              <>
                {isPlaying ? (
                  <button
                    type="button"
                    onClick={handlePause}
                    className="inline-flex flex-1 md:flex-none items-center justify-center gap-2 rounded-full bg-[#23140F] px-5 py-2.5 text-sm font-semibold text-[#FBF6F0] transition-all duration-200 hover:bg-[#3A2118] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85038] cursor-pointer"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path d="M6 5h4v14H6V5zm8 0h4v14h-4V5z" />
                    </svg>
                    <span>Pause</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleResume}
                    className="inline-flex flex-1 md:flex-none items-center justify-center gap-2 rounded-full bg-[#B85038] px-5 py-2.5 text-sm font-semibold text-[#FBF6F0] transition-all duration-200 hover:bg-[#9A3D28] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85038] cursor-pointer"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path d="M8 5v14l11-7L8 5z" />
                    </svg>
                    <span>Resume</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleStop}
                  className="inline-flex flex-1 md:flex-none items-center justify-center gap-2 rounded-full border border-[#5A382A]/30 bg-[#FBF6F0] px-5 py-2.5 text-sm font-semibold text-[#3A2118] transition-all duration-200 hover:bg-[#E6D4C3]/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85038] cursor-pointer"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  >
                    <rect x="6" y="6" width="12" height="12" rx="1.5" />
                  </svg>
                  <span>Stop</span>
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Reading speed, voice picker & progress bar */}
      {isSupported && (
        <div className="mt-4 sm:mt-5 pt-4 border-t border-[#5A382A]/12 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4">
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4">
            <div className="flex flex-wrap items-center justify-between sm:justify-start gap-2">
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#5A382A] mr-1">
                Reading Speed:
              </span>
              <div
                role="group"
                aria-label="Reading speed"
                className="inline-flex items-center rounded-full bg-[#E6D4C3]/65 p-1"
              >
                {SPEED_OPTIONS.map((option) => {
                  const selected = rate === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleRateChange(option.value)}
                      aria-pressed={selected}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85038] ${
                        selected
                          ? "bg-[#23140F] text-[#FBF6F0] shadow-sm"
                          : "text-[#5A382A] hover:text-[#23140F]"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {voiceOptions.length > 0 && (
              <div className="relative flex items-center gap-2" ref={voiceMenuRef}>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#5A382A]">
                  Narrator:
                </span>

                {voiceOptions.length === 1 ? (
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#D49A58]/40 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-[#23140F] shadow-sm">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-[#C8634B] to-[#9A3D28] text-[10px] font-bold text-[#FBF6F0]">
                      {activeVoiceOption?.displayName.charAt(0)}
                    </span>
                    <span>{activeVoiceOption?.displayName}</span>
                    <span className="rounded-full bg-[#E6D4C3]/80 px-1.5 py-0.5 text-[10px] font-semibold text-[#5A382A]">
                      {activeVoiceOption?.region}
                    </span>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setVoiceMenuOpen((prev) => !prev)}
                      aria-haspopup="listbox"
                      aria-expanded={voiceMenuOpen}
                      aria-label="Choose narrator voice"
                      className={`group inline-flex items-center gap-2.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85038] ${
                        voiceMenuOpen
                          ? "border-[#B85038] bg-[#23140F] text-[#FBF6F0] shadow-md shadow-[#23140F]/20"
                          : "border-[#D49A58]/50 bg-white/85 text-[#23140F] shadow-sm hover:border-[#B85038]/60 hover:bg-white hover:shadow-md"
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold transition-colors ${
                          voiceMenuOpen
                            ? "bg-[#C8634B] text-[#FBF6F0]"
                            : "bg-gradient-to-br from-[#C8634B] to-[#9A3D28] text-[#FBF6F0]"
                        }`}
                      >
                        {activeVoiceOption?.displayName.charAt(0)}
                      </span>
                      <span>{activeVoiceOption?.displayName}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold transition-colors ${
                          voiceMenuOpen
                            ? "bg-[#FBF6F0]/15 text-[#E6B87D]"
                            : "bg-[#E6D4C3]/80 text-[#5A382A]"
                        }`}
                      >
                        {activeVoiceOption?.region}
                      </span>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        className={`h-3.5 w-3.5 transition-transform duration-200 ${
                          voiceMenuOpen
                            ? "rotate-180 text-[#E6B87D]"
                            : "text-[#7D4B37]"
                        }`}
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </button>

                    {voiceMenuOpen && (
                      <div
                        role="listbox"
                        aria-label="Available narrators"
                        className="absolute left-0 top-full mt-2 z-30 w-56 sm:w-64 max-w-[calc(100vw-3rem)] max-h-64 overflow-y-auto rounded-2xl border border-[#D49A58]/40 bg-[#FBF6F0]/98 p-1.5 shadow-2xl shadow-[#23140F]/20 backdrop-blur-xl"
                      >
                        <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7D4B37]">
                          Select Narrator
                        </div>
                        <div className="space-y-1">
                          {voiceOptions.map((option) => {
                            const isSelected =
                              option.id === activeVoiceOption?.id;
                            return (
                              <button
                                key={option.id}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                onClick={() => handleVoiceChange(option.id)}
                                className={`w-full flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-all touch-manipulation cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85038] ${
                                  isSelected
                                    ? "bg-[#23140F] text-[#FBF6F0] shadow-sm"
                                    : "text-[#23140F] hover:bg-[#E6D4C3]/65"
                                }`}
                              >
                                <span className="flex items-center gap-2.5 min-w-0">
                                  <span
                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                                      isSelected
                                        ? "bg-[#C8634B] text-[#FBF6F0]"
                                        : option.gender === "male"
                                        ? "bg-[#23140F]/12 text-[#23140F]"
                                        : "bg-[#B85038]/15 text-[#9A3D28]"
                                    }`}
                                  >
                                    {option.displayName.charAt(0)}
                                  </span>
                                  <span className="font-semibold truncate">
                                    {option.displayName}
                                  </span>
                                </span>

                                <span className="flex items-center gap-1.5 shrink-0">
                                  <span
                                    className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                                      isSelected
                                        ? "bg-[#D49A58]/25 text-[#E6B87D]"
                                        : option.gender === "male"
                                        ? "bg-[#23140F]/10 text-[#3A2118]"
                                        : "bg-[#B85038]/12 text-[#9A3D28]"
                                    }`}
                                  >
                                    {option.toneLabel ??
                                      (option.gender === "male"
                                        ? "Man"
                                        : "Woman")}
                                  </span>
                                  <span
                                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                                      isSelected
                                        ? "bg-[#FBF6F0]/15 text-[#EAD9C8]"
                                        : "bg-[#5A382A]/10 text-[#5A382A]"
                                    }`}
                                  >
                                    {option.region}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          {/* Paragraph progress indicators */}
          <div className="flex items-center justify-center lg:justify-end gap-1.5 pt-0.5 lg:pt-0" aria-hidden="true">
            {paragraphs.map((_, idx) => {
              const completedOrCurrent = isActive && idx <= currentIndex;
              const isCurrent = isActive && idx === currentIndex;
              return (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    isCurrent
                      ? "w-7 bg-[#B85038]"
                      : completedOrCurrent
                      ? "w-3.5 bg-[#D49A58]"
                      : "w-3.5 bg-[#5A382A]/20"
                  }`}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
