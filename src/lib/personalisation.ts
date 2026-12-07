export const PERSONALISED_TEXT_MAX = 20;

export type LabelFontId =
  | "great-vibes"
  | "cinzel"
  | "playfair"
  | "montserrat"
  | "cormorant"
  | "jost"
  | "italiana"
  | "marcellus"
  | "dm-serif"
  | "libre-baskerville"
  | "parisienne"
  | "space-grotesk";

export type BottleColorId = "clear" | "champagne" | "rose" | "sage" | "smoke";
export type LabelColorId = "espresso" | "gold" | "burgundy" | "forest" | "slate";
export type LabelAlign = "left" | "center" | "right";
export type LabelPlacement = "high" | "middle" | "low";

export const LABEL_FONTS: { id: LabelFontId; name: string; family: string; sample: string }[] = [
  { id: "great-vibes", name: "Great Vibes", family: '"Great Vibes", cursive', sample: "Romantic script" },
  { id: "cinzel", name: "Cinzel", family: '"Cinzel", serif', sample: "Classical capitals" },
  { id: "playfair", name: "Playfair Display", family: '"Playfair Display", serif', sample: "Editorial elegance" },
  { id: "montserrat", name: "Montserrat", family: '"Montserrat", sans-serif', sample: "Modern geometry" },
  { id: "cormorant", name: "Cormorant Garamond", family: '"Cormorant Garamond", serif', sample: "Refined serif" },
  { id: "jost", name: "Jost", family: '"Jost", sans-serif', sample: "Clean minimalism" },
  { id: "italiana", name: "Italiana", family: '"Italiana", serif', sample: "Airy sophistication" },
  { id: "marcellus", name: "Marcellus", family: '"Marcellus", serif', sample: "Quiet heritage" },
  { id: "dm-serif", name: "DM Serif Display", family: '"DM Serif Display", serif', sample: "Bold character" },
  { id: "libre-baskerville", name: "Libre Baskerville", family: '"Libre Baskerville", serif', sample: "Literary warmth" },
  { id: "parisienne", name: "Parisienne", family: '"Parisienne", cursive', sample: "Playful handwriting" },
  { id: "space-grotesk", name: "Space Grotesk", family: '"Space Grotesk", sans-serif', sample: "Contemporary edge" },
];

export const BOTTLE_COLORS: { id: BottleColorId; name: string; glass: string; edge: string; swatch: string }[] = [
  { id: "clear", name: "Crystal Clear", glass: "var(--glass-clear)", edge: "var(--glass-clear-edge)", swatch: "var(--swatch-clear)" },
  { id: "champagne", name: "Champagne", glass: "var(--glass-champagne)", edge: "var(--glass-champagne-edge)", swatch: "var(--swatch-champagne)" },
  { id: "rose", name: "Rose Quartz", glass: "var(--glass-rose)", edge: "var(--glass-rose-edge)", swatch: "var(--swatch-rose)" },
  { id: "sage", name: "Sage Glass", glass: "var(--glass-sage)", edge: "var(--glass-sage-edge)", swatch: "var(--swatch-sage)" },
  { id: "smoke", name: "Smoked Glass", glass: "var(--glass-smoke)", edge: "var(--glass-smoke-edge)", swatch: "var(--swatch-smoke)" },
];

export const LABEL_COLORS: { id: LabelColorId; name: string; value: string; swatch: string }[] = [
  { id: "espresso", name: "Espresso", value: "var(--foreground)", swatch: "var(--foreground)" },
  { id: "gold", name: "Antique Gold", value: "var(--gold)", swatch: "var(--gold)" },
  { id: "burgundy", name: "Burgundy", value: "var(--label-burgundy)", swatch: "var(--label-burgundy)" },
  { id: "forest", name: "Forest", value: "var(--label-forest)", swatch: "var(--label-forest)" },
  { id: "slate", name: "Slate", value: "var(--label-slate)", swatch: "var(--label-slate)" },
];

export const labelFont = (id: LabelFontId) => LABEL_FONTS.find((font) => font.id === id) ?? LABEL_FONTS[4]!;
export const bottleColor = (id: BottleColorId) => BOTTLE_COLORS.find((color) => color.id === id) ?? BOTTLE_COLORS[0]!;
export const labelColor = (id: LabelColorId) => LABEL_COLORS.find((color) => color.id === id) ?? LABEL_COLORS[0]!;

export interface TextValidation {
  valid: boolean;
  message?: string;
}

const BLOCKED_TERMS = [
  "fuck", "fucking", "motherfucker", "bitch", "bastard", "slut", "whore", "asshole", "cunt",
  "dickhead", "nigger", "nigga", "faggot", "retard", "chutiya", "chutia", "madarchod",
  "behenchod", "bhenchod", "bhosdike", "bhosadike", "bsdk", "randi", "harami", "kameena",
  "kuttiya", "gandu", "laude", "loda", "lavda", "मादरचोद", "बहनचोद", "भैनचोद", "चूतिया",
  "चुतिया", "भोसड़ी", "भोसडी", "रंडी", "हरामी", "कमीना", "गांडू", "गाँडू", "लौड़ा", "लौडा",
];

function normaliseForModeration(value: string): string {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/[@4α]/g, "a")
    .replace(/[8]/g, "b")
    .replace(/[3ε]/g, "e")
    .replace(/[6]/g, "g")
    .replace(/[1!|]/g, "i")
    .replace(/[0ø]/g, "o")
    .replace(/[5$]/g, "s")
    .replace(/[7+]/g, "t")
    .replace(/[2]/g, "z")
    .replace(/(.)\1{2,}/g, "$1$1");
}

/**
 * Shared client/server moderation for personalisation. Compact matching catches
 * spaces, dots, repeated letters and common leetspeak used to disguise abuse.
 */
export function validatePersonalisedText(value: string, required = false): TextValidation {
  const text = value.trim();
  if (!text) return required ? { valid: false, message: "Give your perfume a name." } : { valid: true };
  if (Array.from(text).length > PERSONALISED_TEXT_MAX) {
    return { valid: false, message: `Keep personalised text to ${PERSONALISED_TEXT_MAX} characters or fewer.` };
  }
  if (/[\u0000-\u001f\u007f<>]/.test(text)) {
    return { valid: false, message: "Use letters, numbers and ordinary punctuation only." };
  }
  const normalised = normaliseForModeration(text);
  const compact = normalised.replace(/[^a-z0-9\u0900-\u097f]/g, "");
  if (BLOCKED_TERMS.some((term) => compact.includes(term))) {
    return {
      valid: false,
      message: "This text cannot be used. Please choose respectful wording in English, Hindi or Hinglish.",
    };
  }
  return { valid: true };
}
