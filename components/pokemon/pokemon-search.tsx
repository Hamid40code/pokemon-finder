"use client";

import { useRef, type KeyboardEvent } from "react";
import type { NamedResource } from "@/lib/pokemon/types";
import { formatPokemonName } from "@/lib/pokemon/api";

type PokemonSearchProps = {
  query: string;
  suggestions: NamedResource[];
  isLoading: boolean;
  isNamesLoading: boolean;
  isOpen: boolean;
  highlightedSuggestion: number;
  onQueryChange: (value: string) => void;
  onOpen: () => void;
  onClose: () => void;
  onHighlight: (index: number) => void;
  onSelect: (suggestion: NamedResource) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onSubmit: () => void;
};

export default function PokemonSearch({
  query,
  suggestions,
  isLoading,
  isNamesLoading,
  isOpen,
  highlightedSuggestion,
  onQueryChange,
  onOpen,
  onClose,
  onHighlight,
  onSelect,
  onKeyDown,
  onSubmit,
}: PokemonSearchProps) {
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const showSuggestions = isOpen && query.trim().length > 0 && suggestions.length > 0;

  return (
    <div
      ref={searchBoxRef}
      className="relative z-30 mx-auto mb-8 max-w-2xl"
      onBlur={(event) => {
        if (!searchBoxRef.current?.contains(event.relatedTarget as Node | null)) {
          onClose();
        }
      }}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
        className="panel-glow relative flex w-full flex-col gap-3 rounded-2xl border border-[#b9914d]/25 bg-[#11110f]/90 p-3 sm:flex-row sm:items-center sm:gap-2 sm:rounded-full sm:py-2 sm:pl-5 sm:pr-2"
      >
        <label className="sr-only" htmlFor="pokemon-search">Pokémon name</label>
        <div className="flex min-w-0 flex-1 items-center gap-3 px-2">
          <span aria-hidden="true" className="text-lg text-[#d7a84d]">⌕</span>
          <input
            id="pokemon-search"
            role="combobox"
            aria-autocomplete="list"
            aria-haspopup="listbox"
            aria-expanded={showSuggestions}
            aria-controls="pokemon-suggestions"
            aria-activedescendant={
              showSuggestions && highlightedSuggestion >= 0
                ? `pokemon-suggestion-${highlightedSuggestion}`
                : undefined
            }
            autoComplete="off"
            value={query}
            onFocus={onOpen}
            onChange={(event) => onQueryChange(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Enter a Pokémon name…"
            className="min-w-0 flex-1 bg-transparent py-2 text-sm text-stone-100 outline-none placeholder:text-stone-600"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="rounded-xl bg-gradient-to-r from-[#d8ad5c] to-[#b88a3c] px-7 py-3 text-xs font-black tracking-[0.2em] text-[#17120a] shadow-[0_5px_24px_rgba(184,138,60,0.18)] transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60 sm:rounded-full"
        >
          {isLoading ? "SEARCHING…" : "SEARCH"}
        </button>
      </form>

      {showSuggestions && (
        <div
          id="pokemon-suggestions"
          role="listbox"
          aria-label="Pokémon suggestions"
          className="absolute left-0 right-0 top-[calc(100%+0.65rem)] overflow-hidden rounded-2xl border border-[#b9914d]/30 bg-[#14130f]/[98%] p-2 shadow-[0_18px_55px_rgba(0,0,0,0.65)] backdrop-blur-xl"
        >
          <div className="px-3 pb-2 pt-1 text-[9px] font-bold tracking-[0.2em] text-[#d8ad5c]/75">
            MATCHING POKÉMON
          </div>
          {suggestions.map((suggestion, index) => (
            <button
              id={`pokemon-suggestion-${index}`}
              key={suggestion.url}
              type="button"
              role="option"
              aria-selected={highlightedSuggestion === index}
              onMouseEnter={() => onHighlight(index)}
              onClick={() => onSelect(suggestion)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition ${
                highlightedSuggestion === index
                  ? "bg-[#d8ad5c]/12 text-[#f4d995]"
                  : "text-stone-300 hover:bg-white/[0.05] hover:text-stone-100"
              }`}
            >
              <span className="flex items-center gap-3">
                <span className="grid h-7 w-7 place-items-center rounded-lg border border-[#d8ad5c]/20 bg-[#d8ad5c]/[0.07] text-xs text-[#d8ad5c]">◈</span>
                <span className="font-semibold capitalize">{formatPokemonName(suggestion.name)}</span>
              </span>
              <span className="text-[9px] font-semibold tracking-[0.16em] text-stone-600">SELECT</span>
            </button>
          ))}
          <p className="px-3 pb-1 pt-2 text-[9px] tracking-[0.08em] text-stone-600">
            Use ↑ ↓ to navigate · Enter to select · Esc to close
          </p>
        </div>
      )}

      {isOpen && query.trim().length > 0 && !suggestions.length && isNamesLoading && (
        <div className="absolute left-0 right-0 top-[calc(100%+0.65rem)] rounded-2xl border border-[#b9914d]/25 bg-[#14130f] px-4 py-3 text-xs text-stone-500 shadow-xl">
          Loading Pokémon suggestions…
        </div>
      )}
    </div>
  );
}
