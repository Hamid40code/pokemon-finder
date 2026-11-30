"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import LoadingCard from "@/components/pokemon/loading-card";
import PokemonDetailsCard from "@/components/pokemon/pokemon-details-card";
import PokemonSearch from "@/components/pokemon/pokemon-search";
import { ApiRequestError, loadPokemonExplorerData, loadPokemonSuggestions, PokemonSearchError } from "@/lib/pokemon/api";
import { EXPLORER_STORAGE_KEY, isPersistedExplorerState } from "@/lib/pokemon/storage";
import type { NamedResource, PokemonExplorerData, PersistedExplorerState } from "@/lib/pokemon/types";

type PokemonExplorerProps = {
  initialData: PokemonExplorerData | null;
};

export default function PokemonExplorer({ initialData }: PokemonExplorerProps) {
  const [query, setQuery] = useState(initialData?.query ?? "charizard");
  const [stages, setStages] = useState(initialData?.stages ?? []);
  const [activeStage, setActiveStage] = useState(initialData?.activeStage ?? 0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(Boolean(initialData));
  const [pokemonSuggestions, setPokemonSuggestions] = useState<NamedResource[]>([]);
  const [isNamesLoading, setIsNamesLoading] = useState(false);
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
  const [highlightedSuggestion, setHighlightedSuggestion] = useState(-1);
  const requestNumber = useRef(0);
  const requestController = useRef<AbortController | null>(null);
  const suggestionsController = useRef<AbortController | null>(null);
  const hasRequestedSuggestions = useRef(false);
  const hasSkippedInitialPersistenceWrite = useRef(false);

  const filteredSuggestions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase().replace(/\s+/g, "-");
    if (!normalizedQuery) return [];

    const startsWithQuery = pokemonSuggestions.filter((pokemon) =>
      pokemon.name.startsWith(normalizedQuery),
    );
    const containsQuery = pokemonSuggestions.filter(
      (pokemon) =>
        !pokemon.name.startsWith(normalizedQuery) && pokemon.name.includes(normalizedQuery),
    );

    return [...startsWithQuery, ...containsQuery].slice(0, 7);
  }, [pokemonSuggestions, query]);


  function ensureSuggestionsLoaded() {
    if (hasRequestedSuggestions.current) return;

    hasRequestedSuggestions.current = true;
    const controller = new AbortController();
    suggestionsController.current = controller;
    setIsNamesLoading(true);

    void loadPokemonSuggestions(controller.signal)
      .then((suggestions) => {
        if (!controller.signal.aborted) setPokemonSuggestions(suggestions);
      })
      .catch(() => {
        // Allow another attempt after a network failure; autocomplete is optional.
        if (!controller.signal.aborted) hasRequestedSuggestions.current = false;
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsNamesLoading(false);
      });
  }

  async function searchPokemon(searchTerm: string, pokemonResourceUrl?: string) {
    const cleanName = searchTerm.trim().toLowerCase().replace(/\s+/g, "-");

    // Invalidate and cancel any older lookup, including when the new input is empty.
    requestController.current?.abort();
    requestController.current = null;
    const currentRequest = ++requestNumber.current;

    if (!cleanName) {
      setIsLoading(false);
      setError("Enter a Pokémon name to begin your search.");
      return;
    }

    const controller = new AbortController();
    requestController.current = controller;

    setIsSuggestionsOpen(false);
    setHighlightedSuggestion(-1);
    setIsLoading(true);
    setError("");
    setHasSearched(true);

    try {
      const result = await loadPokemonExplorerData(searchTerm, pokemonResourceUrl, {
        signal: controller.signal,
      });

      if (currentRequest !== requestNumber.current) return;
      setStages(result.stages);
      setActiveStage(result.activeStage);
      setQuery(result.query);
    } catch (caughtError) {
      if (currentRequest !== requestNumber.current) return;
      setStages([]);

      if (caughtError instanceof PokemonSearchError) {
        setError(caughtError.message);
      } else if (caughtError instanceof ApiRequestError && caughtError.status === 404) {
        setError("We couldn't find that Pokémon. Check the spelling and try again.");
      } else {
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : "Something went wrong. Please try again.",
        );
      }
    } finally {
      if (currentRequest === requestNumber.current) setIsLoading(false);
    }
  }

  useEffect(() => {
    let restoredState = false;

    try {
      const savedValue = window.localStorage.getItem(EXPLORER_STORAGE_KEY);
      if (savedValue) {
        const parsedValue: unknown = JSON.parse(savedValue);
        if (isPersistedExplorerState(parsedValue)) {
          setQuery(parsedValue.query);
          setStages(parsedValue.stages);
          setActiveStage(parsedValue.activeStage);
          setHasSearched(true);
          restoredState = true;
        } else {
          window.localStorage.removeItem(EXPLORER_STORAGE_KEY);
        }
      }
    } catch {
      // Ignore unavailable or malformed browser storage and keep the server-provided default.
      try {
        window.localStorage.removeItem(EXPLORER_STORAGE_KEY);
      } catch {
        // Storage may be disabled; the app remains usable in memory.
      }
    }

    if (!restoredState && !initialData) {
      void searchPokemon("charizard");
    }

    return () => {
      requestNumber.current += 1;
      requestController.current?.abort();
      suggestionsController.current?.abort();
    };
    // Initial data is intentionally used only for the first render; localStorage may override it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Avoid writing the initial server-rendered state over a saved browser state on mount.
    if (!hasSkippedInitialPersistenceWrite.current) {
      hasSkippedInitialPersistenceWrite.current = true;
      return;
    }

    // Persist only stable, successfully loaded results—not temporary loading/errors.
    if (isLoading || stages.length === 0) return;

    const stateToSave: PersistedExplorerState = {
      version: 1,
      query,
      stages,
      activeStage,
    };

    try {
      window.localStorage.setItem(EXPLORER_STORAGE_KEY, JSON.stringify(stateToSave));
    } catch {
      // The app still works if browser storage is full or disabled.
    }
  }, [query, stages, activeStage, isLoading]);

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setIsSuggestionsOpen(false);
      setHighlightedSuggestion(-1);
      return;
    }

    if (!filteredSuggestions.length) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setIsSuggestionsOpen(true);
      setHighlightedSuggestion((current) => (current + 1) % filteredSuggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setIsSuggestionsOpen(true);
      setHighlightedSuggestion((current) =>
        current <= 0 ? filteredSuggestions.length - 1 : current - 1,
      );
    } else if (event.key === "Enter" && isSuggestionsOpen && highlightedSuggestion >= 0) {
      event.preventDefault();
      const suggestion = filteredSuggestions[highlightedSuggestion];
      if (suggestion) {
        setQuery(suggestion.name);
        void searchPokemon(suggestion.name, suggestion.url);
      }
    }
  }

  function selectSuggestion(suggestion: NamedResource) {
    setQuery(suggestion.name);
    setIsSuggestionsOpen(false);
    setHighlightedSuggestion(-1);
    void searchPokemon(suggestion.name, suggestion.url);
  }

  return (
    <>
      <PokemonSearch
        query={query}
        suggestions={filteredSuggestions}
        isLoading={isLoading}
        isNamesLoading={isNamesLoading}
        isOpen={isSuggestionsOpen}
        highlightedSuggestion={highlightedSuggestion}
        onQueryChange={(value) => {
          setQuery(value);
          setIsSuggestionsOpen(true);
          setHighlightedSuggestion(-1);
          ensureSuggestionsLoaded();
        }}
        onOpen={() => {
          setIsSuggestionsOpen(true);
          ensureSuggestionsLoaded();
        }}
        onClose={() => {
          setIsSuggestionsOpen(false);
          setHighlightedSuggestion(-1);
        }}
        onHighlight={setHighlightedSuggestion}
        onSelect={selectSuggestion}
        onKeyDown={handleSearchKeyDown}
        onSubmit={() => void searchPokemon(query)}
      />

      <section aria-label="Pokémon details" aria-live="polite" className="mx-auto max-w-5xl">
        {error && (
          <div role="alert" className="mb-5 rounded-xl border border-red-400/30 bg-red-950/35 px-5 py-4 text-center text-sm text-red-200">
            {error}
          </div>
        )}

        {isLoading ? (
          <LoadingCard />
        ) : stages.length > 0 ? (
          <PokemonDetailsCard
            stages={stages}
            activeStage={activeStage}
            onStageChange={setActiveStage}
          />
        ) : !error && hasSearched ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-10 text-center text-sm text-stone-500">
            No Pokémon data to display yet.
          </div>
        ) : null}
      </section>
    </>
  );
}
