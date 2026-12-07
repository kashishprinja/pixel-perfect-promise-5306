import {
  BOTTLES,
  CAPS,
  CAP_SHAPES,
  GLASS_FINISHES,
  type GlassFinish,
  type CapShape,
  CONCENTRATIONS,
  ENGRAVING_PRICE,
  NOTES,
  PACKAGING,
  SIZES,
  TIER_META,
  noteById,
  type BottleId,
  type CapId,
  type ConcentrationId,
  type PackagingId,
  type SizeId,
  type Tier,
} from "./catalog";

export interface Creation {
  name: string;
  discoverySet?: true;
  top: string[];
  heart: string[];
  base: string[];
  concentration: ConcentrationId;
  size: SizeId;
  bottle: BottleId;
  glassFinish?: GlassFinish;
  labelStyle?: "classic" | "minimal" | "botanical" | "noir";
  cap: CapId;
  capShape?: CapShape;
  packaging: PackagingId;
  engraving: string;
  font?: string;
  ink?: string;
  fontSize?: number;
}

export const DEFAULT_CREATION: Creation = {
  name: "",
  top: ["bergamot"],
  heart: ["rose"],
  base: ["vanilla"],
  concentration: "edp",
  size: 50,
  bottle: "monolith",
  cap: "gold",
  packaging: "essential",
  engraving: "",
};

export const DISCOVERY_PRICE = 990;
export const DISCOVERY_CREATION: Creation = {...DEFAULT_CREATION,name:"The Discovery Set",discoverySet:true};
const roundTo10 = (n: number) => Math.round(n / 10) * 10;

export interface PriceBreakdown {
  essence: number;
  bottle: number;
  cap: number;
  packaging: number;
  engraving: number;
  total: number;
}

/** Unit price of one bottle, in INR. */
export function priceCreation(c: Creation): PriceBreakdown {
  if(c.discoverySet) return {essence:DISCOVERY_PRICE,bottle:0,cap:0,packaging:0,engraving:0,total:DISCOVERY_PRICE};
  const size = SIZES.find((s) => s.id === c.size) ?? SIZES[1]!;
  const conc = CONCENTRATIONS.find((x) => x.id === c.concentration) ?? CONCENTRATIONS[1]!;
  const noteSum = [...c.top, ...c.heart, ...c.base].reduce(
    (sum, id) => sum + (noteById(id)?.price ?? 0),
    0,
  );
  const essence = roundTo10((size.base + noteSum * size.noteFactor) * conc.multiplier);
  const bottle = (BOTTLES.find((b) => b.id === c.bottle)?.price ?? 0) + (GLASS_FINISHES.find(b=>b.id===c.glassFinish)?.price ?? 0);
  const cap = (CAPS.find((b) => b.id === c.cap)?.price ?? 0) + (CAP_SHAPES.find(b => b.id === c.capShape)?.price ?? 0);
  const packaging = PACKAGING.find((p) => p.id === c.packaging)?.price ?? 0;
  const engraving = c.engraving.trim() ? ENGRAVING_PRICE : 0;
  return { essence, bottle, cap, packaging, engraving, total: essence + bottle + cap + packaging + engraving };
}

export interface CompositionItem {
  id: string;
  name: string;
  tier: Tier;
  percent: number;
  colorVar: string;
}

/** Fragrance pyramid split: each tier's share divided evenly among its notes. */
export function composition(c: Creation): CompositionItem[] {
  const tiers: Tier[] = ["top", "heart", "base"];
  const active = tiers.filter((t) => c[t].length > 0);
  const totalShare = active.reduce((s, t) => s + TIER_META[t].share, 0) || 1;
  return active.flatMap((t) => {
    const share = (TIER_META[t].share / totalShare) * 100;
    return c[t].map((id) => {
      const n = NOTES.find((x) => x.id === id)!;
      return { id, name: n.name, tier: t, percent: Math.round((share / c[t].length) * 10) / 10, colorVar: n.colorVar };
    });
  });
}

export const FONTS = ["Cormorant Garamond", "Great Vibes", "Playfair Display", "Cinzel", "Montserrat", "Lora", "Dancing Script", "Pinyon Script", "Bodoni Moda", "Libre Baskerville", "Allura", "Sacramento"] as const;
export function textIssue(value: string): string {
  const normalized = value.normalize("NFKC").toLowerCase().replace(/[\u200b-\u200f\ufeff]/g, "").replace(/[013457@$]/g, c => ({"0":"o","1":"i","3":"e","4":"a","5":"s","7":"t","@":"a","$":"s"} as Record<string,string>)[c] ?? c);
  const words = normalized.match(/[\p{L}\p{M}]+/gu) ?? [];
  const blocked = /^(fuck(?:er|ing)?|shit|bitch|asshole|bastard|cunt|chutiya|chutiye|madarchod|motherfucker|behenchod|bhenchod|bhosdike|gaand|gandu|randi|चूतिया|मादरचोद|बहनचोद|भोसड़ीके|गांडू)$/u;
  const compact = words.join("");
  if (words.some(w => blocked.test(w) || blocked.test(w.replace(/(.)\1{2,}/g,"$1"))) || blocked.test(compact)) return "Please choose appropriate, non-offensive text.";
  return "";
}
export function validateCreation(c: Creation): string[] {
  if(c.discoverySet) return [];
  const errors: string[] = [];
  if (!c.top.length) errors.push("Choose at least one top note.");
  if (!c.heart.length) errors.push("Choose at least one heart note.");
  if (!c.base.length) errors.push("Choose at least one base note.");
  if (!c.name.trim()) errors.push("Give your perfume a name.");
  if (c.name.length > 20 || c.engraving.length > 24) errors.push("Personalised text is too long.");
  if (textIssue(c.name) || textIssue(c.engraving)) errors.push("Please choose appropriate, non-offensive text.");
  return errors;
}

// Delivery
export type DeliveryMethod = "standard" | "express";
export const FREE_STANDARD_THRESHOLD = 3990;
export const STANDARD_FEE = 99;
export const EXPRESS_FEE = 199;

export function deliveryFee(subtotal: number, method: DeliveryMethod): number {
  if (subtotal <= 0) return 0;
  if (method === "express") return EXPRESS_FEE;
  return subtotal >= FREE_STANDARD_THRESHOLD ? 0 : STANDARD_FEE;
}

export const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export function cartSubtotal(lines: { creation: Creation; qty: number }[]): number {
  return lines.reduce((sum, l) => sum + priceCreation(l.creation).total * l.qty, 0);
}
