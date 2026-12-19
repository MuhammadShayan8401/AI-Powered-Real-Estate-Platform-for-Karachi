/**
 * Confetti burst for success moments (account created, listing submitted).
 * Plain DOM + Web Animations, no library. Colours come from the site's own tokens, so a palette change carries over.
 * Does nothing for visitors who ask their device to reduce motion.
 */
export function confetti(origin?: { x: number; y: number }, count = 40) {
  if (typeof window === "undefined" || typeof document.body.animate !== "function") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const css = getComputedStyle(document.documentElement);
  const colours = ["--terracotta", "--espresso", "--sand", "--good-bg", "--bad-bg"].map((v) => css.getPropertyValue(v).trim()).filter(Boolean);
  if (!colours.length) return;
  const ox = origin?.x ?? window.innerWidth / 2, oy = origin?.y ?? window.innerHeight * 0.38;
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:90;overflow:hidden";
  document.body.appendChild(layer);
  let left = count;
  for (let i = 0; i < count; i++) {
    const piece = document.createElement("i");
    const w = 6 + Math.random() * 6, h = Math.random() < 0.5 ? w : w * 0.45;
    piece.style.cssText = `position:absolute;left:${ox}px;top:${oy}px;width:${w}px;height:${h}px;background:${colours[i % colours.length]};border-radius:${Math.random() < 0.3 ? "50%" : "2px"}`;
    layer.appendChild(piece);
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.15, speed = 170 + Math.random() * 280;
    const dx = Math.cos(angle) * speed, dy = Math.sin(angle) * speed, spin = (Math.random() - 0.5) * 760;
    piece.animate([
      { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
      { transform: `translate(${dx}px,${dy}px) rotate(${spin / 2}deg)`, opacity: 1, offset: 0.4 },
      { transform: `translate(${dx * 1.3}px,${dy + 440}px) rotate(${spin}deg)`, opacity: 0 },
    ], { duration: 1300 + Math.random() * 800, easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" }).onfinish = () => { if (--left === 0) layer.remove(); };
  }
}
