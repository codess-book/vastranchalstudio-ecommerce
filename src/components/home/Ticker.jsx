/** Endless gold ticker of categories between hero and content. */
export function Ticker({ items }) {
  const row = (
    <ul className="flex shrink-0 items-center">
      {items.map((item) => (
        <li key={item} className="flex items-center">
          <span className="px-7 font-serif text-2xl font-light whitespace-nowrap text-cream italic sm:text-3xl">
            {item}
          </span>
          <span aria-hidden="true" className="text-sm text-champagne">
            ✦
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <div
      className="overflow-hidden border-y border-champagne/20 bg-primary py-4"
      aria-hidden="true"
    >
      <div className="flex w-max animate-marquee [animation-duration:30s]">
        {row}
        {row}
      </div>
    </div>
  );
}
