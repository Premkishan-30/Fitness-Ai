# Animation ownership

- GSAP + ScrollTrigger + Lenis own scroll-driven and pinned sections, GSAP timelines, and the preloader.
- Framer Motion owns component mount/unmount, hover/press, layout, route transitions, and modal motion.
- An element is animated by one library only; do not let GSAP and Framer Motion write to the same element.
- Keep one Lenis instance synchronized with ScrollTrigger via `lenis.on('scroll', ScrollTrigger.update)` and the GSAP ticker.
- Scope every GSAP animation to `gsap.context()` and revert that context on cleanup for React StrictMode safety.
- Honor `prefers-reduced-motion`; skip decorative motion or use a static equivalent.
