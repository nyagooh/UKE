"use client";

/** Points next/image at the sizes made by scripts/images.mjs after a build. While you're designing
 *  with `npm run dev` those don't exist yet, so the original photo is used. */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  if (process.env.NODE_ENV === "development") return `${encodeURI(src)}?w=${width}`;
  return encodeURI(`/_img${src.replace(/\.\w+$/, "")}-${width}.webp`);
}
