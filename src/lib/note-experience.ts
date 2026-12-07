import citrusImg from "@/assets/family-citrus.jpg";
import floralImg from "@/assets/family-floral.jpg";
import freshImg from "@/assets/family-fresh.jpg";
import gourmandImg from "@/assets/family-gourmand.jpg";
import orientalImg from "@/assets/family-oriental.jpg";
import woodyImg from "@/assets/family-woody.jpg";
import type { Creation } from "./creation";
import { CONCENTRATIONS } from "./catalog";

export interface NoteExperience {
  id: string;
  image: string;
  imageAlt: string;
  scene: string;
  association: string;
  freshness: number;
  sweetness: number;
  warmth: number;
  intensity: number;
}

const EXPERIENCES: NoteExperience[] = [
  { id: "bergamot", image: citrusImg, imageAlt: "Sunlit citrus fruit", scene: "A sunny morning with the windows open", association: "Bright, optimistic and instantly uplifting.", freshness: 92, sweetness: 28, warmth: 20, intensity: 46 },
  { id: "lemon", image: citrusImg, imageAlt: "Fresh lemons in daylight", scene: "A leisurely breakfast on a sun-drenched terrace", association: "Crisp energy for warm, easygoing days.", freshness: 96, sweetness: 22, warmth: 16, intensity: 50 },
  { id: "pink-pepper", image: orientalImg, imageAlt: "Warm spices and amber tones", scene: "A lively evening with music and conversation", association: "A playful sparkle with a confident edge.", freshness: 52, sweetness: 24, warmth: 62, intensity: 70 },
  { id: "neroli", image: freshImg, imageAlt: "Airy white blossoms", scene: "A white shirt catching a gentle ocean breeze", association: "Clean, polished and quietly joyful.", freshness: 82, sweetness: 42, warmth: 32, intensity: 48 },
  { id: "rose", image: floralImg, imageAlt: "Soft rose petals", scene: "Fresh flowers on a beautifully set dinner table", association: "Romantic, graceful and timeless.", freshness: 44, sweetness: 64, warmth: 52, intensity: 65 },
  { id: "jasmine", image: floralImg, imageAlt: "Delicate jasmine blossoms", scene: "A garden walk just after sunset", association: "Luminous petals with an expressive character.", freshness: 42, sweetness: 68, warmth: 58, intensity: 72 },
  { id: "iris", image: floralImg, imageAlt: "Powdery iris petals", scene: "A quiet afternoon in an art gallery", association: "Soft, composed and effortlessly refined.", freshness: 46, sweetness: 40, warmth: 40, intensity: 54 },
  { id: "lavender", image: freshImg, imageAlt: "Lavender in fresh air", scene: "Clean linen drying in a peaceful garden", association: "Calm, herbal and reassuringly familiar.", freshness: 78, sweetness: 30, warmth: 38, intensity: 48 },
  { id: "vanilla", image: gourmandImg, imageAlt: "Vanilla in a cosy café setting", scene: "A cosy café and a warm cup between your hands", association: "Creamy comfort that feels close and welcoming.", freshness: 10, sweetness: 94, warmth: 90, intensity: 60 },
  { id: "musk", image: freshImg, imageAlt: "Soft clean fabric", scene: "The comforting feeling of freshly washed cotton", association: "Soft, skin-like and easy to wear every day.", freshness: 62, sweetness: 34, warmth: 54, intensity: 38 },
  { id: "sandalwood", image: woodyImg, imageAlt: "Sandalwood in a peaceful forest", scene: "A peaceful forest path after light rain", association: "Grounded, meditative and smoothly reassuring.", freshness: 22, sweetness: 30, warmth: 88, intensity: 64 },
  { id: "amber", image: orientalImg, imageAlt: "Golden amber resin", scene: "Golden-hour light across a quiet reading room", association: "Warm, enveloping and gently luxurious.", freshness: 12, sweetness: 70, warmth: 96, intensity: 76 },
  { id: "oud", image: woodyImg, imageAlt: "Dark aromatic woods", scene: "An intimate evening in a wood-panelled library", association: "Deep, smoky and unmistakably expressive.", freshness: 8, sweetness: 24, warmth: 92, intensity: 98 },
];

export const noteExperience = (id: string) => EXPERIENCES.find((experience) => experience.id === id);

export interface ScentCharacter {
  freshness: number;
  sweetness: number;
  warmth: number;
  intensity: number;
}

export function scentCharacter(creation: Creation): ScentCharacter {
  const selected = [...creation.top, ...creation.heart, ...creation.base]
    .map(noteExperience)
    .filter((experience): experience is NoteExperience => Boolean(experience));
  if (!selected.length) return { freshness: 0, sweetness: 0, warmth: 0, intensity: 0 };
  const average = (key: keyof ScentCharacter) =>
    Math.round(selected.reduce((sum, experience) => sum + experience[key], 0) / selected.length);
  const concentration = CONCENTRATIONS.find((item) => item.id === creation.concentration)?.multiplier ?? 1;
  return {
    freshness: average("freshness"),
    sweetness: average("sweetness"),
    warmth: average("warmth"),
    intensity: Math.min(100, Math.round(average("intensity") * (0.75 + concentration * 0.25))),
  };
}

export function selectedExperiences(creation: Creation): NoteExperience[] {
  const ids = [...creation.top, ...creation.heart, ...creation.base];
  return ids.map(noteExperience).filter((experience): experience is NoteExperience => Boolean(experience));
}
