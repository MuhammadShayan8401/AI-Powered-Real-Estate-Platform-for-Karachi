# Interaction effects

Twenty small effects, each a reusable piece with a real place in the site. Styles are in `src/styles/effects.css`
and use the tokens in `tokens.css`, so a palette change carries through. With "reduce motion" switched on in the
visitor's device, movement is removed (Framer Motion's `reducedMotion="user"` plus a reduced-motion block in CSS).

| # | Effect | Component or file | Where it appears |
|---|--------|-------------------|------------------|
| 1 | 3D tilt | `components/motion/useTilt.ts` | Property cards (grid view), stat cards |
| 2 | Number pop-in | `components/motion/PopNumber.tsx` | Stat cards, price-check range, score rings |
| 3 | Text state swaps | `components/motion/SwapText.tsx` | Log in / Create account, Search, Check price, Save property, post-ad buttons |
| 4 | Confetti burst | `lib/confetti.ts` | Account created, listing submitted |
| 5 | Gooey plus reveal | `components/motion/QuickActions.tsx` | "+" button bottom left: Price check, Compare areas, Post an Ad (hidden on the post form) |
| 6 | Icon swap | `components/motion/IconSwap.tsx` | Menu and close, chat button, show/hide password, copy link, quick actions |
| 7 | Success check | `components/motion/SuccessCheck.tsx` | Every success notice, success toasts |
| 8 | Avatar group hover | `components/motion/AvatarGroup.tsx` | About page, team |
| 9 | Card stack hover | `components/motion/CardStack.tsx` | Dashboard overview, "Your shortlist" |
| 10 | Error state shake | `hooks/useShake.ts` (used by `Field`, `Checkbox`) | Any field or checkbox with an error, error notices, error summary |
| 11 | Input clear with dissolve | `components/forms/ClearableInput.tsx` | Home search, Smart Search |
| 12 | Skeleton loader and reveal | `components/motion/SkeletonReveal.tsx` | Search results, saved, my properties, price-check result |
| 13 | Text reveal | `components/motion/TextReveal.tsx` | Home headline, plain-text page titles (`PageHeader`) |
| 14 | Shimmer text | `components/motion/ShimmerText.tsx` | "Estimating…", "Searching…", chat "Thinking" |
| 15 | Organic shimmer | `.skeleton` rules in `effects.css` | All skeleton blocks |
| 16 | Dropdown menu morph | `components/layout/AccountMenu.tsx` | Navbar, once signed in |
| 17 | Toast open/close | `components/providers/ToastProvider.tsx` (`useToast()`) | Save and unsave (with Undo), copy link, log out, save after login |
| 18 | Like button | `components/motion/LikeButton.tsx` | Heart on property cards |
| 19 | Learn more hover | `components/motion/LearnMore.tsx` | Tool list on the home page |
| 20 | Checkbox check | `components/forms/Checkbox.tsx` | Terms checkbox, Parking available |

## Notes

- **Price check pending state.** The estimate is instant (rule-based demo), so `PriceCheckView` waits `PENDING_MS` (600 ms)
  to show the skeleton, shimmer text and button swap. Set it to `0` to remove the wait. It is skipped when reduced motion is on.
- **Toasts** work anywhere under the root layout: `const toast = useToast(); toast({ tone: "success", title: "Saved" })`.
- **Shake on repeat submits.** Pass `attempt={n}` (a counter you bump on each failed submit) to `Input`, `Select`, `TextArea`,
  `Field` or `Checkbox` so the same message shakes again.
- **Gooey filter.** Uses an SVG filter on a layer of plain circles; the icons sit on a separate sharp layer. Tune `GAP` in
  `QuickActions.tsx` for how far the bubbles travel.
