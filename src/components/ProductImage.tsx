import Image from "next/image";

import { cn, isRemoteImage } from "@/lib/utils";

/** A product picture on its blue stage. The parent sets the size. */
export function ProductImage({
  src,
  alt,
  sizes,
  priority,
  className,
  imageClassName,
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
}) {
  return (
    <div className={cn("product-stage relative overflow-hidden", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={isRemoteImage(src)}
        className={cn("object-contain", imageClassName)}
      />
    </div>
  );
}
