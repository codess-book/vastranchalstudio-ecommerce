/**
 * Admin text marks gold italic words with *asterisks*:
 * "Woven with *intention*, worn with grace."
 */
export function Emphasis({ text, className = 'text-gold-dark' }) {
  return String(text ?? '')
    .split(/(\*[^*]+\*)/)
    .map((part, index) =>
      part.length > 2 && part.startsWith('*') && part.endsWith('*') ? (
        <em key={index} className={className}>
          {part.slice(1, -1)}
        </em>
      ) : (
        part
      ),
    );
}
