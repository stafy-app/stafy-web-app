/** True when the user asked the OS for less motion. Read at the moment of use, so a changed setting applies at once. */
export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
