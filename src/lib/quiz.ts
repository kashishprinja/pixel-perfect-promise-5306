import type { BottleId, ConcentrationId, FamilyId } from "./catalog";
import { familyById } from "./catalog";
import { DEFAULT_CREATION, type Creation } from "./creation";

export type QuizKey = "personality" | "mood" | "occasion" | "family" | "intensity" | "longevity";
export type QuizAnswers = Partial<Record<QuizKey, string>>;

export interface QuizQuestion {
  key: QuizKey;
  eyebrow: string;
  title: string;
  options: { value: string; label: string; hint: string }[];
}

export const QUIZ: QuizQuestion[] = [
  {
    key: "personality",
    eyebrow: "Personality",
    title: "Which word describes you best?",
    options: [
      { value: "romantic", label: "Creative", hint: "Imaginative, expressive, thoughtful" },
      { value: "sophisticated", label: "Sophisticated", hint: "Polished, composed, refined" },
      { value: "adventurous", label: "Adventurous", hint: "Curious, bold, spontaneous" },
      { value: "free-spirited", label: "Free-spirited", hint: "Easy, natural, light" },
      { value: "mysterious", label: "Independent", hint: "Focused, original, self-assured" },
      { value: "playful", label: "Playful", hint: "Warm, joyful, a little sweet" },
    ],
  },
  {
    key: "mood",
    eyebrow: "Mood",
    title: "How do you want to feel when you wear it?",
    options: [
      { value: "calm", label: "Calm", hint: "Grounded and serene" },
      { value: "confident", label: "Confident", hint: "Poised and powerful" },
      { value: "sensual", label: "Comfortable", hint: "Relaxed, warm, at ease" },
      { value: "energised", label: "Energised", hint: "Bright and awake" },
    ],
  },
  {
    key: "occasion",
    eyebrow: "Occasion",
    title: "Where will this scent go with you?",
    options: [
      { value: "everyday", label: "Everyday", hint: "Your daily signature" },
      { value: "office", label: "Office", hint: "Polished, never loud" },
      { value: "evening", label: "Social gatherings", hint: "Family dinners and community events" },
      { value: "celebration", label: "Special celebrations", hint: "Weddings, milestones" },
      { value: "travel", label: "Travel", hint: "Holidays and new places" },
    ],
  },
  {
    key: "family",
    eyebrow: "Fragrance family",
    title: "Which world are you drawn to?",
    options: [
      { value: "floral", label: "Floral", hint: "Rose, jasmine, petals" },
      { value: "woody", label: "Woody", hint: "Sandalwood, cedar" },
      { value: "citrus", label: "Citrus", hint: "Bergamot, lemon" },
      { value: "fresh", label: "Fresh", hint: "Neroli, green, airy" },
      { value: "oriental", label: "Oriental", hint: "Amber, spice, oud" },
      { value: "gourmand", label: "Gourmand", hint: "Vanilla, tonka" },
    ],
  },
  {
    key: "intensity",
    eyebrow: "Intensity",
    title: "How present should your scent be?",
    options: [
      { value: "soft", label: "Subtle", hint: "Light and understated" },
      { value: "balanced", label: "Balanced", hint: "Noticed, never overpowering" },
      { value: "bold", label: "Bold", hint: "Leaves a trail behind you" },
    ],
  },
  {
    key: "longevity",
    eyebrow: "Longevity",
    title: "How long should it last?",
    options: [
      { value: "short", label: "4–6 hours", hint: "Light and refreshable" },
      { value: "medium", label: "6–8 hours", hint: "Morning to evening" },
      { value: "long", label: "Long-lasting", hint: "10 hours and beyond" },
    ],
  },
];

const BOTTLE_BY_PERSONALITY: Record<string, BottleId> = {
  romantic: "orb",
  playful: "orb",
  sophisticated: "monolith",
  "free-spirited": "monolith",
  adventurous: "facette",
  mysterious: "facette",
};

const CONC_BY_LONGEVITY: Record<string, ConcentrationId> = {
  short: "edt",
  medium: "edp",
  long: "extrait",
};

const NAME_IDEAS: Record<FamilyId, string[]> = {
  floral: ["Petal Reverie", "Rose Lumière"],
  woody: ["Santal Hour", "Quiet Cedar"],
  citrus: ["Citrine Morning", "Golden Zest"],
  fresh: ["Linen Air", "Salt & Neroli"],
  oriental: ["Velvet Dusk", "Amber Nocturne"],
  gourmand: ["Vanilla Silk", "Sweet Ember"],
};

export function profileTitle(a: QuizAnswers): string {
  const fam = familyById(a.family ?? "")?.name ?? "Signature";
  const p = QUIZ[0]!.options.find((o) => o.value === a.personality)?.label ?? "Curious";
  return `The ${p} ${fam}`;
}

/** Turns quiz answers into a starting perfume for the studio. */
export function recommendFromQuiz(a: QuizAnswers): Creation {
  const family = familyById(a.family ?? "") ?? familyById("floral")!;
  let base = [...family.recipe.base];
  if (a.intensity === "bold" && !base.includes("oud")) base = [base[0]!, "oud"];
  if (a.intensity === "soft") base = base.includes("musk") ? ["musk"] : [base[0]!, "musk"].slice(0, 2);
  const ideas = NAME_IDEAS[family.id];
  return {
    ...DEFAULT_CREATION,
    name: a.mood === "sensual" || a.mood === "confident" ? ideas[1]! : ideas[0]!,
    top: [...family.recipe.top],
    heart: [...family.recipe.heart],
    base,
    concentration: CONC_BY_LONGEVITY[a.longevity ?? "medium"] ?? "edp",
    bottle: BOTTLE_BY_PERSONALITY[a.personality ?? ""] ?? "monolith",
    packaging: a.occasion === "celebration" ? "heirloom" : "signature",
  };
}
