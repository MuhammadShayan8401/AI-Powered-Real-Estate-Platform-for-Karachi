import Image from "next/image";
import Link from "next/link";

export const BRAND_URDU = "آشیانہ";

/** Original icon PNG (1536 x 1024, real transparency). `box` is the visible artwork inside that canvas. */
const ICON = { src: "/assets/logos/aashiana-icon.png", width: 1536, height: 1024, box: { x: 273, y: 164, w: 983, h: 658 } };
/** Wordmark display copy: the original PNG with its baked-in checkerboard removed and the margins trimmed. */
const WORDMARK = { src: "/assets/logos/aashiana-wordmark-clean.png", width: 2017, height: 519 };

/** Brand name as live Urdu text. */
export function BrandName({ className = "" }: { className?: string }) {
  return <span lang="ur" dir="rtl" className={`brand-ur ${className}`}>{BRAND_URDU}</span>;
}

/**
 * Icon-only logo. The PNG has large transparent margins, so it is shown through a crop window
 * (CSS only; the file itself is never edited). `height` is the height of the visible artwork in px.
 */
export function IconMark({ height = 36, plate = false, decorative = false }: { height?: number; plate?: boolean; decorative?: boolean }) {
  const { box, width, height: h } = ICON;
  const crop = (
    <span className="icon-crop" style={{ height, aspectRatio: `${box.w} / ${box.h}` }}>
      <Image
        src={ICON.src} alt={decorative ? "" : `${BRAND_URDU} logo`} width={width} height={h} unoptimized priority
        style={{ width: `${(width / box.w) * 100}%`, left: `${(-box.x / box.w) * 100}%`, top: `${(-box.y / box.h) * 100}%` }}
      />
    </span>
  );
  return plate ? <span className="icon-plate">{crop}</span> : crop;
}

/** Navbar logo: icon on the left, Urdu brand name as live text beside it. */
export function BrandLockup({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="brand-lockup" aria-label={`${BRAND_URDU} home`}>
      <IconMark height={26} decorative />
      <BrandName />
    </Link>
  );
}

/** Full Urdu wordmark (icon + name + tagline). `plate` adds a compact cream background for dark surfaces. */
export function Wordmark({ height = 56, plate = false, href = "/", fluid }: { height?: number; plate?: boolean; href?: string | null; fluid?: number }) {
  const img = (
    <span className={`wordmark ${plate ? "wordmark--plate" : ""}`}>
<<<<<<< HEAD
      <Image src={WORDMARK.src} alt={`${BRAND_URDU} — Property Valuation, Karachi`} width={WORDMARK.width} height={WORDMARK.height} unoptimized priority style={fluid ? { width: "100%", maxWidth: fluid, height: "auto" } : { height, width: "auto" }} />
=======
      <Image src={WORDMARK.src} alt={`${BRAND_URDU} — AI Property Valuation, Karachi`} width={WORDMARK.width} height={WORDMARK.height} unoptimized priority style={fluid ? { width: "100%", maxWidth: fluid, height: "auto" } : { height, width: "auto" }} />
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
    </span>
  );
  return href ? <Link href={href} aria-label={`${BRAND_URDU} home`}>{img}</Link> : img;
}
