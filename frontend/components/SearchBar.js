'use client';

import { useState } from 'react';

export default function SearchBar({ onSearch, placeholder }) {
  const [query, setQuery] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    onSearch?.(query);
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none"
      >
        <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.4" />
        <path d="M11.2 11.2L15 15" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder || 'Ask anything across your meetings…'}
        className="w-full rounded-full border border-paper-line bg-paper-raised pl-11 pr-4 py-3 text-sm text-ink placeholder:text-ink-muted/70 focus:border-signal-500 outline-none transition-colors shadow-card"
      />
    </form>
  );
}
