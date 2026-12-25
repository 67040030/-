import {
  Apple,
  Bird,
  BookOpen,
  Brain,
  Calendar,
  Cloud,
  CloudLightning,
  Compass,
  Fish,
  Flower2,
  Gem,
  Globe,
  Heart,
  Home,
  Lamp,
  Leaf,
  Library,
  Lightbulb,
  MapPin,
  Moon,
  Mountain,
  Music,
  Palette,
  Rainbow,
  Search,
  Smile,
  Sparkles,
  Star,
  Sun,
  Telescope,
  TrainFront,
  Trees,
  Umbrella,
  Watch,
  Waves,
  Wheat,
  HelpCircle,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { VocabEntry, WordCategory } from '../types/game';

const CATEGORY_THEMES: Record<
  WordCategory,
  {
    bg: string;
    ring: string;
    accent: string;
    glow: string;
    label: string;
  }
> = {
  nature: {
    bg: 'from-[#0d2838] via-[#0e2240] to-[#191d3f]',
    ring: 'border-cyan-400/35',
    accent: 'text-cyan-300',
    glow: 'rgba(34, 211, 238, 0.24)',
    label: 'Nature',
  },
  everyday: {
    bg: 'from-[#1a1f45] via-[#221d4a] to-[#111b36]',
    ring: 'border-violet-400/35',
    accent: 'text-violet-300',
    glow: 'rgba(167, 139, 250, 0.24)',
    label: 'Everyday',
  },
  emotion: {
    bg: 'from-[#281a44] via-[#1c1a42] to-[#111c3a]',
    ring: 'border-fuchsia-400/30',
    accent: 'text-fuchsia-300',
    glow: 'rgba(217, 70, 239, 0.2)',
    label: 'Feelings',
  },
  learning: {
    bg: 'from-[#14234a] via-[#1a1e47] to-[#0f1f3d]',
    ring: 'border-sky-400/35',
    accent: 'text-sky-300',
    glow: 'rgba(56, 189, 248, 0.22)',
    label: 'Learning',
  },
  travel: {
    bg: 'from-[#0f293e] via-[#172146] to-[#1d1c42]',
    ring: 'border-teal-400/35',
    accent: 'text-teal-300',
    glow: 'rgba(45, 212, 191, 0.22)',
    label: 'Travel',
  },
  science: {
    bg: 'from-[#0d1f42] via-[#161b48] to-[#231844]',
    ring: 'border-indigo-400/40',
    accent: 'text-cyan-300',
    glow: 'rgba(99, 102, 241, 0.28)',
    label: 'Science',
  },
  arts: {
    bg: 'from-[#261a4a] via-[#1d1b44] to-[#122242]',
    ring: 'border-purple-400/35',
    accent: 'text-purple-300',
    glow: 'rgba(192, 132, 252, 0.24)',
    label: 'Arts',
  },
  animals: {
    bg: 'from-[#11293d] via-[#152242] to-[#221c44]',
    ring: 'border-emerald-400/30',
    accent: 'text-emerald-300',
    glow: 'rgba(52, 211, 153, 0.22)',
    label: 'Wildlife',
  },
};

const WORD_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  APPLE: Apple,
  OCEAN: Waves,
  CLOUD: Cloud,
  MUSIC: Music,
  SMILE: Smile,
  EARTH: Globe,
  DREAM: Moon,
  LIGHT: Sun,
  TRAIN: TrainFront,
  BREAD: Wheat,
  WATER: Waves,
  HOUSE: Home,
  RIVER: Waves,
  HEART: Heart,
  PLANT: Leaf,
  TIGER: Sparkles,
  SPACE: Star,
  PEACE: Flower2,
  BOOK: BookOpen,
  STAR: Star,
  BIRD: Bird,
  MOON: Moon,
  BRAIN: Brain,
  WATCH: Watch,
  BEAUTIFUL: Flower2,
  KNOWLEDGE: BookOpen,
  ADVENTURE: Compass,
  BUTTERFLY: Bird,
  MOUNTAIN: Mountain,
  DISCOVER: Search,
  HAPPINESS: Smile,
  UMBRELLA: Umbrella,
  LANGUAGE: Globe,
  FRIENDLY: Heart,
  ELEPHANT: Sparkles,
  UNIVERSE: Globe,
  JOURNEY: MapPin,
  FREEDOM: Bird,
  CREATIVE: Palette,
  TREASURE: Gem,
  EDUCATION: Library,
  COMPASS: Compass,
  FOREST: Trees,
  GALAXY: Star,
  HARMONY: Music,
  ISLAND: Mountain,
  LANTERN: Lamp,
  LIBRARY: Library,
  MELODY: Music,
  MYSTERY: HelpCircle,
  RAINBOW: Rainbow,
  SCIENCE: Lightbulb,
  TELESCOPE: Telescope,
  THUNDER: CloudLightning,
  VILLAGE: Home,
  WISDOM: Lightbulb,
  WONDERFUL: Sparkles,
  BRILLIANT: Lightbulb,
  DOLPHIN: Fish,
  CALENDAR: Calendar,
};

interface WordIllustrationProps {
  entry: VocabEntry;
  compact?: boolean;
}

/**
 * Custom layered vector educational illustration rendered strictly
 * after the player answers correctly (or in the post-game review).
 */
export function WordIllustration({
  entry,
  compact = false,
}: WordIllustrationProps) {
  const theme = CATEGORY_THEMES[entry.category] ?? CATEGORY_THEMES.learning;
  const IconComponent = WORD_ICONS[entry.word] ?? BookOpen;

  if (compact) {
    return (
      <div
        className={`relative w-12 h-12 shrink-0 rounded-xl border ${theme.ring} bg-gradient-to-br ${theme.bg} flex items-center justify-center overflow-hidden`}
      >
        <div
          className="absolute inset-0 opacity-70"
          style={{
            background: `radial-gradient(circle at 30% 25%, ${theme.glow}, transparent 70%)`,
          }}
        />
        <IconComponent className={`relative w-5 h-5 ${theme.accent}`} />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border ${theme.ring} bg-gradient-to-br ${theme.bg} p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5`}
    >
      {/* Subtle geometric SVG backdrop motif */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 w-56 h-56 opacity-25"
        viewBox="0 0 200 200"
        fill="none"
      >
        <circle cx="100" cy="100" r="88" stroke="url(#gwcRing)" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="100" cy="100" r="62" stroke="url(#gwcRing)" strokeWidth="1" />
        <circle cx="100" cy="100" r="36" stroke="url(#gwcRing)" strokeWidth="0.75" strokeOpacity="0.6" />
        <path d="M12 100 H188 M100 12 V188" stroke="url(#gwcRing)" strokeWidth="0.6" strokeOpacity="0.45" />
        <defs>
          <linearGradient id="gwcRing" x1="0" y1="0" x2="200" y2="200" gradientUnits="userSpaceOnUse">
            <stop stopColor="#22D3EE" />
            <stop offset="1" stopColor="#A78BFA" />
          </linearGradient>
        </defs>
      </svg>

      {/* Center artwork medallion */}
      <div className="relative shrink-0 w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border border-white/12 bg-[#090d22]/55 flex items-center justify-center shadow-inner animate-float">
        <div
          className="absolute inset-0 rounded-2xl"
          style={{
            background: `radial-gradient(circle at 50% 40%, ${theme.glow}, transparent 72%)`,
          }}
        />
        {entry.word === 'APPLE' ? (
          <svg viewBox="0 0 64 64" className="relative w-14 h-14" aria-hidden="true">
            <path d="M33 16c1-6 6-10 12-9-1 6-6 10-12 9Z" fill="#34d399" />
            <path d="M32 18V11" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M32 21c-6-4-17-1-17 11 0 13 8 24 14 24 2 0 3-1 3-1s1 1 3 1c6 0 14-11 14-24 0-12-11-15-17-11Z" fill="url(#appleGrad)" />
            <ellipse cx="24" cy="30" rx="3" ry="6" transform="rotate(-18 24 30)" fill="#fff" fillOpacity="0.28" />
            <defs>
              <linearGradient id="appleGrad" x1="15" y1="18" x2="48" y2="56" gradientUnits="userSpaceOnUse">
                <stop stopColor="#fb7185" />
                <stop offset="1" stopColor="#9333ea" />
              </linearGradient>
            </defs>
          </svg>
        ) : entry.word === 'MOUNTAIN' ? (
          <svg viewBox="0 0 64 64" className="relative w-16 h-16" aria-hidden="true">
            <circle cx="48" cy="18" r="7" fill="#67e8f9" fillOpacity="0.85" />
            <path d="M6 50L25 18l11 18 7-10 15 24H6Z" fill="url(#mtnGrad)" />
            <path d="M25 18l5 8-5 2-5-2 5-8Z" fill="#f8fafc" fillOpacity="0.9" />
            <defs>
              <linearGradient id="mtnGrad" x1="6" y1="18" x2="58" y2="50" gradientUnits="userSpaceOnUse">
                <stop stopColor="#38bdf8" />
                <stop offset="1" stopColor="#6d28d9" />
              </linearGradient>
            </defs>
          </svg>
        ) : entry.word === 'RAINBOW' ? (
          <svg viewBox="0 0 64 64" className="relative w-16 h-16" aria-hidden="true">
            <path d="M8 46a24 24 0 0 1 48 0" stroke="#f472b6" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M14 46a18 18 0 0 1 36 0" stroke="#fbbf24" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M20 46a12 12 0 0 1 24 0" stroke="#34d399" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M26 46a6 6 0 0 1 12 0" stroke="#38bdf8" strokeWidth="4" fill="none" strokeLinecap="round" />
          </svg>
        ) : entry.word === 'OCEAN' || entry.word === 'WATER' || entry.word === 'RIVER' ? (
          <svg viewBox="0 0 64 64" className="relative w-16 h-16" aria-hidden="true">
            <path d="M8 26c6-6 12-6 18 0s12 6 18 0 10-4 12-2" stroke="#67e8f9" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M8 38c6-6 12-6 18 0s12 6 18 0 10-4 12-2" stroke="#38bdf8" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M8 50c6-6 12-6 18 0s12 6 18 0 10-4 12-2" stroke="#a78bfa" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </svg>
        ) : entry.word === 'BUTTERFLY' ? (
          <svg viewBox="0 0 64 64" className="relative w-16 h-16" aria-hidden="true">
            <ellipse cx="21" cy="25" rx="12" ry="10" transform="rotate(-24 21 25)" fill="#22d3ee" fillOpacity="0.82" />
            <ellipse cx="43" cy="25" rx="12" ry="10" transform="rotate(24 43 25)" fill="#a78bfa" fillOpacity="0.85" />
            <ellipse cx="23" cy="40" rx="8" ry="7" transform="rotate(-12 23 40)" fill="#818cf8" fillOpacity="0.8" />
            <ellipse cx="41" cy="40" rx="8" ry="7" transform="rotate(12 41 40)" fill="#38bdf8" fillOpacity="0.8" />
            <rect x="30" y="18" width="4" height="28" rx="2" fill="#f8fafc" />
          </svg>
        ) : (
          <IconComponent className={`relative w-12 h-12 sm:w-14 sm:h-14 ${theme.accent}`} />
        )}
      </div>

      {/* Word reveal metadata */}
      <div className="relative flex-1 text-center sm:text-left min-w-0">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-indigo-200/70 mb-1">
          <span>{theme.label}</span>
          {entry.partOfSpeech && (
            <>
              <span aria-hidden="true">·</span>
              <span>{entry.partOfSpeech}</span>
            </>
          )}
          {entry.phonetic && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{entry.phonetic}</span>
            </>
          )}
        </div>

        <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-white">
          {entry.word}
        </h3>
        <p className="font-thai text-xl sm:text-2xl font-semibold text-cyan-300 mt-0.5">
          {entry.thai}
        </p>

        <p className="text-sm text-indigo-100/80 mt-2.5 leading-relaxed">
          “{entry.example}”
        </p>
      </div>
    </div>
  );
}
