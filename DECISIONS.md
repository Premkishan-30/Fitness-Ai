# Redesign autofix decisions

1. **Use local production preview when the supplied Vercel URL is gated.** The preview redirects to the Vercel login page, so it cannot be inspected without credentials. Use the repository's built app and `vite preview` as the visual and behavioral source of truth; do not attempt to bypass the gate.
2. **Preserve routing, product copy, and interactions.** Styling and reliability work stays within the landing page and its existing app-route smoke checks.
3. **Treat motion as progressive enhancement.** Reduced motion and layouts without pinned animation should show the final usable state; GSAP contexts remain scoped and revert on cleanup.
4. **QA iteration numbering starts at `1`.** Playwright writes viewport/motion screenshots under `frontend/qa-artifacts/<iteration>/` so they can be reviewed without being confused with committed application assets.

## Initial local audit

1. **Critical — remote preview unavailable:** the supplied URL redirects to Vercel login. Local preview is used instead.
2. **High — product styling inconsistent:** several landing sections still use blue/slate corporate utility styling, while the token sheet is only partially applied.
3. **High — hub geometry/entrance needs measurement:** the source orbit uses a fixed viewBox-derived layout and should be checked against actual container and node centers at responsive widths.
4. **High — animation visibility needs end-to-end checks:** footer/content includes scroll-triggered autoAlpha reveals and the page has multiple pinned and lazy sections.
5. **Medium — desktop layout width is fragile:** initial local document sizing varies from viewport width; enforce a no-overflow layout at all required widths.

## Verification log

- Baseline `npm run build`: passed; existing Three.js chunk warning (about 983 kB minified).
- Baseline `npm run lint`: passed.
