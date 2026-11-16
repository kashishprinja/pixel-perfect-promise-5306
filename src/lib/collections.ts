import { DEFAULT_CREATION, type Creation } from "./creation";

export interface FeaturedBlend {
  id: string;
  title: string;
  story: string;
  creation: Creation;
}

export const FEATURED: FeaturedBlend[] = [
  {
    id: "velvet-dusk",
    title: "Velvet Dusk",
    story: "Saffron-kissed amber and jasmine for evenings that linger.",
    creation: { ...DEFAULT_CREATION, name: "Velvet Dusk", top: ["pink-pepper"], heart: ["jasmine", "rose"], base: ["amber", "oud"], concentration: "extrait", bottle: "facette", cap: "gold" },
  },
  {
    id: "citrine-morning",
    title: "Citrine Morning",
    story: "Bergamot and lemon on clean musk — sunlight in a bottle.",
    creation: { ...DEFAULT_CREATION, name: "Citrine Morning", top: ["bergamot", "lemon"], heart: ["lavender"], base: ["musk"], concentration: "edt", bottle: "monolith", cap: "ivory" },
  },
  {
    id: "santal-reverie",
    title: "Santal Reverie",
    story: "Creamy sandalwood and powdery iris, softly vanilla.",
    creation: { ...DEFAULT_CREATION, name: "Santal Reverie", top: ["neroli"], heart: ["iris"], base: ["sandalwood", "vanilla"], concentration: "edp", bottle: "orb", cap: "walnut" },
  },
];
