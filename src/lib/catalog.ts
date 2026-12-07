import floralImg from "@/assets/family-floral.jpg";
import woodyImg from "@/assets/family-woody.jpg";
import citrusImg from "@/assets/family-citrus.jpg";
import freshImg from "@/assets/family-fresh.jpg";
import orientalImg from "@/assets/family-oriental.jpg";
import gourmandImg from "@/assets/family-gourmand.jpg";

export type Tier = "top" | "heart" | "base";
export type FamilyId = "floral" | "woody" | "citrus" | "fresh" | "oriental" | "gourmand";
export type SizeId = 30 | 50 | 100;
export type ConcentrationId = "edt" | "edp" | "extrait";
export type BottleId = "monolith" | "facette" | "orb" | "tall" | "oval";
export type GlassFinish = "clear" | "frosted" | "blush" | "smoke" | "emerald" | "amber";
export const GLASS_FINISHES: {id: GlassFinish; name:string; tint:string; price:number}[] = [{id:"clear",name:"Crystal clear",tint:"#ffffff",price:0},{id:"frosted",name:"Frosted ivory",tint:"#eee8df",price:100},{id:"blush",name:"Blush pink",tint:"#cf879c",price:150},{id:"smoke",name:"Smoky grey",tint:"#4f515b",price:200},{id:"emerald",name:"Emerald green",tint:"#39806a",price:250},{id:"amber",name:"Amber glass",tint:"#b87936",price:150}];
export type CapId = "gold" | "ivory" | "walnut" | "silver" | "rose" | "black" | "crystal";
export type CapShape = "classic" | "cylinder" | "sphere" | "faceted" | "square";
export const CAP_SHAPES: {id: CapShape; name: string; price: number}[] = [{id:"classic",name:"Original",price:0},{id:"cylinder",name:"Cylinder",price:100},{id:"sphere",name:"Sphere",price:200},{id:"faceted",name:"Faceted jewel",price:350},{id:"square",name:"Square",price:100}];
export type PackagingId = "essential" | "signature" | "heirloom";

export interface Note {
  id: string;
  name: string;
  tier: Tier;
  description: string;
  price: number; // surcharge at 50ml, INR
  colorVar: string;
}

export const NOTES: Note[] = [
  { id: "bergamot", name: "Bergamot", tier: "top", description: "Sparkling Calabrian citrus with a soft floral edge.", price: 0, colorVar: "--note-bergamot" },
  { id: "lemon", name: "Lemon", tier: "top", description: "Sun-bright Amalfi zest, crisp and luminous.", price: 0, colorVar: "--note-lemon" },
  { id: "pink-pepper", name: "Pink Pepper", tier: "top", description: "A rosy, spiced shimmer that lifts any blend.", price: 100, colorVar: "--note-pink-pepper" },
  { id: "neroli", name: "Neroli", tier: "top", description: "Orange blossom petals, airy and honeyed.", price: 150, colorVar: "--note-neroli" },
  { id: "rose", name: "Rose", tier: "heart", description: "Velvet Damask rose, elegant and full-bodied.", price: 180, colorVar: "--note-rose" },
  { id: "jasmine", name: "Jasmine", tier: "heart", description: "Night-blooming sambac, radiant and soft.", price: 150, colorVar: "--note-jasmine" },
  { id: "iris", name: "Iris", tier: "heart", description: "Powdery orris butter, cool and refined.", price: 300, colorVar: "--note-iris" },
  { id: "lavender", name: "Lavender", tier: "heart", description: "Provençal lavender, herbal and calming.", price: 0, colorVar: "--note-lavender" },
  { id: "vanilla", name: "Vanilla", tier: "base", description: "Madagascan bourbon vanilla, creamy and warm.", price: 120, colorVar: "--note-vanilla" },
  { id: "musk", name: "Musk", tier: "base", description: "Clean white musk — skin-like and soft.", price: 0, colorVar: "--note-musk" },
  { id: "sandalwood", name: "Sandalwood", tier: "base", description: "Mysore-style sandalwood, milky and smooth.", price: 250, colorVar: "--note-sandalwood" },
  { id: "amber", name: "Amber", tier: "base", description: "Golden resins with a glowing, enveloping warmth.", price: 180, colorVar: "--note-amber" },
  { id: "oud", name: "Oud", tier: "base", description: "Rare agarwood — deep, smoky and opulent.", price: 450, colorVar: "--note-oud" },
];

export const TIER_META: Record<Tier, { label: string; subtitle: string; share: number }> = {
  top: { label: "Top Notes", subtitle: "The first impression · 15 minutes", share: 20 },
  heart: { label: "Heart Notes", subtitle: "The character · 2–4 hours", share: 35 },
  base: { label: "Base Notes", subtitle: "The lasting memory · all day", share: 45 },
};

export const MAX_NOTES_PER_TIER = 2;

export const SIZES: { id: SizeId; label: string; base: number; noteFactor: number }[] = [
  { id: 30, label: "30 ml", base: 1990, noteFactor: 0.6 },
  { id: 50, label: "50 ml", base: 2790, noteFactor: 1 },
  { id: 100, label: "100 ml", base: 4490, noteFactor: 1.7 },
];

export const CONCENTRATIONS: {
  id: ConcentrationId;
  label: string;
  oil: string;
  longevity: string;
  multiplier: number;
}[] = [
  { id: "edt", label: "Eau de Toilette", oil: "8–12% essence", longevity: "4–6 hours", multiplier: 1 },
  { id: "edp", label: "Eau de Parfum", oil: "15–20% essence", longevity: "6–8 hours", multiplier: 1.2 },
  { id: "extrait", label: "Extrait de Parfum", oil: "25–30% essence", longevity: "10+ hours", multiplier: 1.45 },
];

export const BOTTLES: { id: BottleId; name: string; description: string; price: number }[] = [
  { id: "monolith", name: "Monolith", description: "Architectural, heavy-based square flacon.", price: 0 },
  { id: "facette", name: "Facette", description: "Hand-cut faceted crystal silhouette.", price: 250 },
  { id: "orb", name: "Orb", description: "A soft, sculptural sphere of glass.", price: 350 },
  {id:"tall",name:"Column",description:"Tall minimalist glass bottle.",price:0},
  {id:"oval",name:"Petal",description:"Smooth oval glass silhouette.",price:100},
];

export const CAPS: { id: CapId; name: string; price: number }[] = [
  { id: "gold", name: "Champagne Gold", price: 0 },
  { id: "ivory", name: "Ivory Resin", price: 0 },
  { id: "walnut", name: "Walnut Wood", price: 300 },
  { id: "silver", name: "Polished Silver", price: 180 },
  { id: "rose", name: "Rose Gold", price: 220 },
  { id: "black", name: "Matte Black", price: 150 },
  { id: "crystal", name: "Crystal Finish", price: 400 },
];

export const PACKAGING: { id: PackagingId; name: string; description: string; price: number }[] = [
  { id: "essential", name: "Essential Sleeve", description: "Recycled ivory sleeve with gold foil crest.", price: 0 },
  { id: "signature", name: "Signature Box", description: "Linen-wrapped rigid box, satin ribbon & wax seal.", price: 350 },
  { id: "heirloom", name: "Heirloom Case", description: "Walnut presentation case lined in velvet.", price: 850 },
];

export const ENGRAVING_PRICE = 0;
export const ENGRAVING_MAX = 24;
export const NAME_MAX = 20;

export interface Family {
  id: FamilyId;
  name: string;
  tagline: string;
  description: string;
  keyNotes: string[];
  mood: string;
  image: string;
  recipe: { top: string[]; heart: string[]; base: string[] };
}

export const FAMILIES: Family[] = [
  {
    id: "floral",
    name: "Floral",
    tagline: "Elegant · Luminous · Soft",
    description:
      "A bouquet captured in glass. Florals bloom with rose, jasmine and soft petals — a timeless expression of freshness and grace.",
    keyNotes: ["Rose", "Jasmine", "Peony"],
    mood: "Festive occasions, weddings, soft daytime elegance",
    image: floralImg,
    recipe: { top: ["bergamot"], heart: ["rose", "jasmine"], base: ["musk"] },
  },
  {
    id: "woody",
    name: "Woody",
    tagline: "Grounded · Warm · Refined",
    description:
      "Sandalwood, cedar and dry incense. Woody scents feel like quiet confidence — polished, timeless and deeply comforting.",
    keyNotes: ["Sandalwood", "Cedar", "Vetiver"],
    mood: "Boardrooms, autumn walks, understated luxury",
    image: woodyImg,
    recipe: { top: ["pink-pepper"], heart: ["iris"], base: ["sandalwood"] },
  },
  {
    id: "citrus",
    name: "Citrus",
    tagline: "Radiant · Zesty · Uplifting",
    description:
      "Sun-drenched zest of bergamot, lemon and mandarin. Citrus fragrances sparkle with optimism and effortless energy.",
    keyNotes: ["Bergamot", "Lemon", "Mandarin"],
    mood: "Summer mornings, travel, a bright everyday ritual",
    image: citrusImg,
    recipe: { top: ["lemon", "bergamot"], heart: ["lavender"], base: ["musk"] },
  },
  {
    id: "fresh",
    name: "Fresh",
    tagline: "Clean · Airy · Serene",
    description:
      "Green leaves, sea air and crisp herbs. Fresh scents feel like a deep breath — pure, calm and quietly modern.",
    keyNotes: ["Neroli", "Lavender", "Sea Salt"],
    mood: "Workdays, gym-to-dinner, warm climates",
    image: freshImg,
    recipe: { top: ["neroli", "lemon"], heart: ["lavender"], base: ["musk"] },
  },
  {
    id: "oriental",
    name: "Oriental",
    tagline: "Opulent · Spiced · Magnetic",
    description:
      "Amber resins, saffron and precious spices. Oriental perfumes are rich, mysterious and impossible to forget.",
    keyNotes: ["Amber", "Saffron", "Oud"],
    mood: "Evening soirées, winter nights, statement moments",
    image: orientalImg,
    recipe: { top: ["pink-pepper"], heart: ["jasmine"], base: ["amber", "oud"] },
  },
  {
    id: "gourmand",
    name: "Gourmand",
    tagline: "Sweet · Cosy · Indulgent",
    description:
      "Vanilla, tonka and caramel. Gourmand scents are edible, comforting and irresistibly warm on the skin.",
    keyNotes: ["Vanilla", "Tonka", "Caramel"],
    mood: "Café visits, cosy weekends, cold-weather comfort",
    image: gourmandImg,
    recipe: { top: ["bergamot"], heart: ["iris"], base: ["vanilla"] },
  },
];

export const noteById = (id: string) => NOTES.find((n) => n.id === id);
export const familyById = (id: string) => FAMILIES.find((f) => f.id === id);
