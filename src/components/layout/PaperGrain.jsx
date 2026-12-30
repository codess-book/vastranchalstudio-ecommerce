/**
 * A faint paper grain over the whole shop, so every page reads like fine
 * printed paper. It sits on top of everything without taking clicks, and,
 * on its own layer with no blending, it is painted once and never repainted
 * as the page scrolls.
 */
export function PaperGrain() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] bg-grain opacity-20 will-change-transform print:hidden forced-colors:hidden"
    />
  );
}
