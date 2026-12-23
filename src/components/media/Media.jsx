// @ts-check
import "./media.css";

/**
 * An image that reserves its space before it loads, so the page does not jump (CLS), and loads only
 * when it nears the screen. width and height are the file's size in pixels; CSS scales the image
 * to fit and keeps their ratio. alt describes the image, or is "" when it only decorates.
 * srcset lists other sizes of the same file, and sizes says how wide the layout shows it.
 * Other props, such as id or aria-*, go on the <img>.
 * @param {import("../../data/types.js").Image & { sizes?: string } & Omit<import("react").ComponentPropsWithoutRef<"img">, "src" | "alt" | "width" | "height" | "srcSet" | "sizes">} props
 */
export default function Media({ src, alt, width, height, srcset, sizes, ...props }) {
  return (
    <img
      data-media
      src={src}
      alt={alt}
      width={width}
      height={height}
      srcSet={srcset}
      sizes={srcset ? sizes : undefined}
      loading="lazy"
      decoding="async"
      {...props}
    />
  );
}
