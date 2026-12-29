/* =========================================================
   Photography: Uke's own shoot in Kisumu.
   Every photo is a different shot, except the two small smiling faces (joyFace, beingFace),
   which are close-ups from `culture` and `cover`.
   To swap a photo: add the file to /public/images/uke under a
   new name, then update `src`, the size and `alt` here.
   ========================================================= */

export type Photo = { src: string; alt: string; credit: string; w: number; h: number };

/** The photographer's name. Shown behind "Photo credits" in the footer; hidden while empty. */
const credit: string = "";

export const photos = {
  cover: { src: "/images/uke/boat-two-friends.jpg", w: 2400, h: 1600, credit, alt: "Two women in Uke tops sit in the bow of a pink boat on Lake Victoria, smiling into the sun" },
  portrait: { src: "/images/uke/laughing-together.jpg", w: 948, h: 1279, credit, alt: "Two friends lean in close and laugh together in a pink boat on the lake" },
  smiling: { src: "/images/uke/white-top-smile.jpg", w: 792, h: 1056, credit, alt: "A woman in a white Uke top smiles at the camera, one arm in the air" },
  joyFace: { src: "/images/uke/eyes-closed-laugh.jpg", w: 720, h: 532, credit, alt: "A woman laughs with her eyes closed" },
  beingFace: { src: "/images/uke/sun-on-face.jpg", w: 900, h: 439, credit, alt: "A woman smiles into the sun" },
  together: { src: "/images/uke/boat-laughing.jpg", w: 1600, h: 1380, credit, alt: "Two friends lean together in a boat, laughing over a newspaper" },
  phone: { src: "/images/uke/smiling-at-phone.jpg", w: 792, h: 1056, credit, alt: "A woman in a navy Uke top smiles at her phone in a boat on the lake" },
  becoming: { src: "/images/uke/boat-soft-smile.jpg", w: 1280, h: 1600, credit, alt: "A woman in a white Uke top leans back in a pink boat on the lake, smiling softly as she looks across the water" },
  social: { src: "/images/uke/friend-photo.jpg", w: 1600, h: 1067, credit, alt: "A woman poses in a boat, laughing, while her friend takes her photo" },
  reading: { src: "/images/uke/more-joy-smile.jpg", w: 1008, h: 1260, credit, alt: "A woman smiles down at a Uke Times page that reads: More joy, more often" },
  culture: { src: "/images/uke/town-laughing.jpg", w: 1416, h: 1770, credit, alt: "A woman in a Uke top and long patterned skirt laughs on a Kisumu street corner" },
  outing: { src: "/images/uke/kampala-street-sign.jpg", w: 1600, h: 2000, credit, alt: "A woman reads the Uke Times under the Kampala Street sign in Kisumu" },
  retreat: { src: "/images/uke/arms-up-laughing.jpg", w: 1176, h: 1470, credit, alt: "A woman in a white Uke top laughs in a pink boat with both arms in the air" },
  conversation: { src: "/images/uke/sharing-secrets.jpg", w: 864, h: 1080, credit, alt: "Two friends on a bench put their heads together behind an open Uke Times" },
  event: { src: "/images/uke/two-friends-smile.jpg", w: 792, h: 1056, credit, alt: "Two friends sit close in a pink boat on the lake, one beaming at the camera" },
  gaze: { src: "/images/uke/boat-gaze.jpg", w: 780, h: 1598, credit, alt: "A woman in a navy Uke top looks up into the sun, hand on her hip" },
  bigSmile: { src: "/images/uke/big-smile.jpg", w: 842, h: 1700, credit, alt: "A woman in a grey Uke top gives the camera a big, open smile" },
} satisfies Record<string, Photo>;

export const photoCredits = Array.from(new Set(Object.values(photos).map((p) => p.credit))).filter(Boolean);
