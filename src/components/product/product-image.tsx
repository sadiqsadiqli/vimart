import Image from "next/image";
import { cn } from "@/lib/utils";

type Props = { src: string | null; alt: string; sizes: string; eager?: boolean; className?: string };

/** SVG olduğu kimi verilir, JPG/PNG isə next/image ilə WebP-yə çevrilir. */
export function ProductImage({ src, alt, sizes, eager, className }: Props) {
  if (!src) return <span className={cn("block aspect-[6/7]", className)} />;
  return (
    <Image
      src={src}
      alt={alt}
      width={960}
      height={1120}
      sizes={sizes}
      unoptimized={src.endsWith(".svg")}
      loading={eager ? "eager" : "lazy"}
      className={cn("h-auto w-full", className)}
    />
  );
}
