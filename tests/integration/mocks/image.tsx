/* eslint-disable @next/next/no-img-element */
import type { ImgHTMLAttributes } from "react";
export default function Image({ src, alt, priority, unoptimized, fill, ...rest }: ImgHTMLAttributes<HTMLImageElement> & { src: string; priority?: boolean; unoptimized?: boolean; fill?: boolean }) {
  void priority; void unoptimized; void fill;
  return <img src={src} alt={alt ?? ""} {...rest} />;
}
