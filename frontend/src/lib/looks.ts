// Decorative fashion photos in public/images/looks (free Unsplash License; team decision of
// 5 Dec 2026). They show styles, never outfits for rent, so no price or provider goes with them.
import type { Look } from "@/components/ui/LookPhoto";

export const LOOKS = {
  mehndi: { src: "/images/looks/mehndi.jpg", alt: "Woman in a yellow and maroon embroidered lehenga" },
  baraat: { src: "/images/looks/baraat.jpg", alt: "Bride in a pink lehenga standing in a stone archway" },
  valima: { src: "/images/looks/valima.jpg", alt: "Woman in a pastel green lehenga with a sheer dupatta" },
  eid: { src: "/images/looks/eid.jpg", alt: "Woman in a pink sharara suit in a garden" },
  detail: { src: "/images/looks/detail.jpg", alt: "Close-up of red and gold zardozi embroidery" },
  jewel: { src: "/images/looks/jewel.jpg", alt: "Bride in a blue embellished outfit and jewellery" },
  garden: { src: "/images/looks/garden.jpg", alt: "Woman in a green lehenga sitting by an arched window" },
  lilac: { src: "/images/looks/lilac.jpg", alt: "Woman in a lilac lehenga in a flower garden" },
  kurtaPink: { src: "/images/looks/kurta-pink.jpg", alt: "Woman in a pink floral kurta and trousers" },
  coordPink: { src: "/images/looks/coord-pink.jpg", alt: "Woman in a pink printed co-ord set" },
  printed: { src: "/images/looks/printed.jpg", alt: "Woman in a printed casual kurta set" },
  lawnWhite: { src: "/images/looks/lawn-white.jpg", alt: "Woman in a white lawn kurta on a staircase" },
  floralWhite: { src: "/images/looks/floral-white.jpg", alt: "Woman in a white kurta with pink flowers" },
  velvetBlack: { src: "/images/looks/velvet-black.jpg", alt: "Woman in a black velvet formal suit with a shawl" },
  formalPlum: { src: "/images/looks/formal-plum.jpg", alt: "Woman in a plum formal suit with a dupatta" },
  formalLemon: { src: "/images/looks/formal-lemon.jpg", alt: "Woman in a pale yellow embroidered suit" },
  formalRed: { src: "/images/looks/formal-red.jpg", alt: "Woman in a red embroidered formal suit" },
  formalBlack: { src: "/images/looks/formal-black.jpg", alt: "Woman in a black suit with white embroidery" },
  shararaGreen: { src: "/images/looks/sharara-green.jpg", alt: "Woman in a green and white sharara" },
} satisfies Record<string, Look>;

// Landing hero runway (#75): everyday, formal and festive outfits mixed, so the site is not
// only about bridal wear (Khadija, 5 Dec 2026).
export const RUNWAY: Look[] = [
  LOOKS.kurtaPink,
  LOOKS.formalRed,
  LOOKS.mehndi,
  LOOKS.lawnWhite,
  LOOKS.velvetBlack,
  LOOKS.coordPink,
  LOOKS.formalLemon,
  LOOKS.baraat,
  LOOKS.printed,
  LOOKS.formalPlum,
  LOOKS.floralWhite,
  LOOKS.formalBlack,
  LOOKS.shararaGreen,
  LOOKS.valima,
];
