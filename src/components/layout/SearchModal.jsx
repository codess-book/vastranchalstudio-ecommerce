import { Search } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';

const POPULAR = ['Sarees', 'Kurta sets', 'Co-ord sets', 'Dresses', 'Tops'];

/** Search entry point. Results page and live suggestions come with the catalog. */
export function SearchModal({ open, onOpenChange }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const go = (term) => {
    const q = term.trim();
    if (!q) return;
    onOpenChange(false);
    setQuery('');
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Search" className="max-w-lg">
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          go(query);
        }}
      >
        <Input
          type="search"
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search sarees, kurtis, dresses..."
          aria-label="Search products"
          leftIcon={<Search />}
          enterKeyHint="search"
        />
      </form>
      <p className="mt-6 mb-3 text-[11px] tracking-[0.14em] text-muted uppercase">Popular</p>
      <div className="flex flex-wrap gap-2">
        {POPULAR.map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => go(term)}
            className="rounded-full border border-line px-4 py-2 text-sm text-ink transition-colors hover:border-primary hover:text-primary"
          >
            {term}
          </button>
        ))}
      </div>
    </Modal>
  );
}
