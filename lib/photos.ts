/* =========================================================
   Photography. Placeholder imagery from Unsplash and Pexels
   (both free to use) until Uke has its own shoots.
   To swap a photo: replace the file in /public/images, keep
   the name (or change `src` here), and update the credit.
   ========================================================= */

export type Photo = { src: string; alt: string; credit: string; w: number; h: number };

export const photos = {
  cover: { src: "/images/hero-golden.jpg", w: 2400, h: 1600, credit: "Pexels", alt: "Three stylish Black women laugh together in warm golden light, one in a pink hat, one in a marigold dress" },
  portrait: { src: "/images/portrait-close.jpg", w: 1200, h: 1800, credit: "melvin Ankrah", alt: "Close portrait of a smiling woman with an afro, resting against a red cushion" },
  table: { src: "/images/still-life-table.jpg", w: 1200, h: 1797, credit: "Magdalena Raczka", alt: "Flowers in vintage glass bottles on a sage linen tablecloth" },
  red: { src: "/images/portrait-red.jpg", w: 1200, h: 1500, credit: "Godfred Kwakye", alt: "A woman in a white shirt crouches against a deep red backdrop" },
  flowers: { src: "/images/flowers-light.jpg", w: 1200, h: 800, credit: "Claire", alt: "Two stems in glass vases caught in a slice of late light" },
  together: { src: "/images/together.jpg", w: 1600, h: 2000, credit: "Dwayne Joe", alt: "Two women with natural hair embrace and laugh against a dark backdrop in Nairobi" },
  becoming: { src: "/images/becoming-red.jpg", w: 1600, h: 2000, credit: "Studio YW", alt: "A woman in a black dress crouches, chin in hand, against a deep red studio backdrop" },
  social: { src: "/images/cal-social.jpg", w: 1600, h: 1067, credit: "Pexels", alt: "Two women laugh together on a sofa, one in rust, one in ivory" },
  gathering: { src: "/images/gathering.jpg", w: 1200, h: 2133, credit: "Kingsley Hemans", alt: "A woman in a kente headwrap laughs in front of a gingham cloth" },
  reading: { src: "/images/cal-circle.jpg", w: 1600, h: 1067, credit: "Pexels", alt: "Three women share a book on a cream sofa, laughing" },
  pottery: { src: "/images/cal-creative.jpg", w: 1600, h: 1067, credit: "Pexels", alt: "A woman in a red apron paints at an easel in a sunlit studio" },
  outing: { src: "/images/cal-outing.jpg", w: 1600, h: 1067, credit: "Pexels", alt: "Two friends rest on rocks by the water on a day out" },
  retreat: { src: "/images/cal-retreat.jpg", w: 1600, h: 2400, credit: "Pexels", alt: "Two friends lie on a blanket in the grass, taking a selfie and laughing" },
  conversation: { src: "/images/cal-conversation.jpg", w: 1600, h: 1067, credit: "Pexels", alt: "Three women in bright prints and a headwrap chat over mugs of tea" },
  stillLife: { src: "/images/flower-still-life.jpg", w: 1200, h: 1389, credit: "Abraham van Beyeren (public domain, via Europeana)", alt: "A lush Dutch still life of roses, tulips and peonies on a dark ledge" },
} satisfies Record<string, Photo>;

export const photoCredits = Array.from(new Set(Object.values(photos).map((p) => p.credit)));
