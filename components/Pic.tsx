import Image from "next/image";
import type { Photo } from "@/lib/photos";

type Props = {
  photo: Photo;
  className?: string;
  /** Editorial caption under the image, e.g. "Fig. 02 — Kisumu, golden hour". */
  caption?: React.ReactNode;
  sizes?: string;
  priority?: boolean;
  /** CSS object-position for the crop, e.g. "50% 30%". */
  focus?: string;
};

/** An editorial image frame: fills its box, crops with `focus`, optional figure caption. */
export function Pic({ photo, className = "", caption, sizes = "50vw", priority, focus }: Props) {
  return (
    <figure className={`pic ${className}`.trim()}>
      <div className="pic__frame">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes={sizes}
          priority={priority}
          style={focus ? { objectPosition: focus } : undefined}
        />
      </div>
      {caption && <figcaption className="pic__cap">{caption}</figcaption>}
    </figure>
  );
}
