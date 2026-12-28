import Image from "next/image";
import type { Photo } from "@/lib/photos";

type Props = {
  photo: Photo;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** CSS object-position for the crop, e.g. "50% 30%". */
  focus?: string;
};

/** An editorial image frame: fills its box, crops with `focus`. */
export function Pic({ photo, className = "", sizes = "50vw", priority, focus }: Props) {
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
    </figure>
  );
}
