import type { NamedResource, PokemonCardData, PokemonExplorerData } from "@/lib/pokemon/types";

const API_ROOT = "https://pokeapi.co/api/v2";

export class PokemonSearchError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PokemonSearchError";
  }
}

export class ApiRequestError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

export type PokemonFetchOptions = {
  signal?: AbortSignal;
  /** Enables Next.js Data Cache revalidation when called from a Server Component. */
  revalidate?: number;
};

type PokemonApiResponse = {
  id: number;
  name: string;
  sprites: {
    front_default: string | null;
    other?: {
      "official-artwork"?: {
        front_default: string | null;
      };
    };
  };
  stats: Array<{
    base_stat: number;
    stat: NamedResource;
  }>;
  types: Array<{
    slot: number;
    type: NamedResource;
  }>;
  species: NamedResource;
};

type SpeciesApiResponse = {
  flavor_text_entries: Array<{
    flavor_text: string;
    language: NamedResource;
  }>;
  evolution_chain: NamedResource;
  genera?: Array<{
    genus: string;
    language: NamedResource;
  }>;
};

type EvolutionLink = {
  species: NamedResource;
  evolves_to: EvolutionLink[];
};

type EvolutionApiResponse = {
  chain: EvolutionLink;
};

type PokemonListResponse = {
  results: NamedResource[];
};

async function fetchJson<T>(url: string, options: PokemonFetchOptions = {}): Promise<T> {
  const requestOptions: RequestInit & { next?: { revalidate: number } } = {};

  if (options.signal) requestOptions.signal = options.signal;
  if (options.revalidate !== undefined) {
    requestOptions.next = { revalidate: options.revalidate };
  }

  const response = await fetch(url, requestOptions);

  if (!response.ok) {
    throw new ApiRequestError(
      response.status,
      response.status === 404
        ? "The requested PokéAPI resource was not found."
        : "The PokéAPI request failed. Please try again in a moment.",
    );
  }

  return (await response.json()) as T;
}

function findPathToPokemon(
  node: EvolutionLink,
  targetName: string,
  path: string[] = [],
): string[] | null {
  const nextPath = [...path, node.species.name];
  if (node.species.name === targetName) return nextPath;

  for (const child of node.evolves_to) {
    const found = findPathToPokemon(child, targetName, nextPath);
    if (found) return found;
  }

  return null;
}

function findEvolutionNode(node: EvolutionLink, name: string): EvolutionLink | null {
  if (node.species.name === name) return node;

  for (const child of node.evolves_to) {
    const found = findEvolutionNode(child, name);
    if (found) return found;
  }

  return null;
}

function getThreeEvolutionStages(chain: EvolutionLink, searchedName: string): string[] {
  const pathToSearched = findPathToPokemon(chain, searchedName) ?? [chain.species.name];
  let stages: string[];

  if (pathToSearched.length >= 3) {
    // Keep the searched Pokémon visible, even when it is a late evolution.
    stages = pathToSearched.slice(-3);
  } else {
    stages = [...pathToSearched];
    let currentNode = findEvolutionNode(chain, pathToSearched[pathToSearched.length - 1]);

    while (stages.length < 3 && currentNode?.evolves_to.length) {
      // Follow the first available branch when the searched Pokémon can evolve.
      currentNode = currentNode.evolves_to[0];
      stages.push(currentNode.species.name);
    }

    // When a family has several alternate evolutions (for example, Eevee),
    // use another branch to fill the final preview slot instead of disabling it.
    if (stages.length < 3 && pathToSearched.length === 1) {
      const rootNode = findEvolutionNode(chain, pathToSearched[0]);
      for (const alternate of rootNode?.evolves_to.slice(1) ?? []) {
        if (stages.length >= 3) break;
        stages.push(alternate.species.name);
      }
    }
  }

  return stages.slice(0, 3);
}

function toPokemonCardData(
  pokemon: PokemonApiResponse,
  species: SpeciesApiResponse,
): PokemonCardData {
  const englishEntry = species.flavor_text_entries.find((entry) => entry.language.name === "en");
  const englishGenus = species.genera?.find((entry) => entry.language.name === "en");
  const hpStat = pokemon.stats.find((stat) => stat.stat.name === "hp");

  return {
    id: pokemon.id,
    name: pokemon.name,
    image: pokemon.sprites.other?.["official-artwork"]?.front_default ?? pokemon.sprites.front_default,
    hp: hpStat?.base_stat ?? 0,
    types: pokemon.types.map((item) => item.type.name),
    description:
      englishEntry?.flavor_text.replace(/[\n\f]/g, " ").replace(/\s+/g, " ").trim() ??
      "No Pokédex description is available for this Pokémon yet.",
    genus: englishGenus?.genus ?? "Pokémon",
  };
}

async function fetchPokemonCard(
  name: string,
  options: PokemonFetchOptions,
): Promise<PokemonCardData> {
  const pokemon = await fetchJson<PokemonApiResponse>(
    `${API_ROOT}/pokemon/${encodeURIComponent(name)}`,
    options,
  );
  const species = await fetchJson<SpeciesApiResponse>(pokemon.species.url, options);
  return toPokemonCardData(pokemon, species);
}

/** Loads a Pokémon and up to two related forms for both server and client rendering. */
export async function loadPokemonExplorerData(
  searchTerm: string,
  pokemonResourceUrl?: string,
  options: PokemonFetchOptions = {},
): Promise<PokemonExplorerData> {
  const cleanName = searchTerm.trim().toLowerCase().replace(/\s+/g, "-");
  if (!cleanName) {
    throw new Error("Enter a Pokémon name to begin your search.");
  }

  const pokemonUrl =
    pokemonResourceUrl ?? `${API_ROOT}/pokemon/${encodeURIComponent(cleanName)}`;
  const searchedPokemon = await fetchJson<PokemonApiResponse>(pokemonUrl, options);

  let species: SpeciesApiResponse;
  let evolution: EvolutionApiResponse;
  let stages: PokemonCardData[];

  try {
    species = await fetchJson<SpeciesApiResponse>(searchedPokemon.species.url, options);
    evolution = await fetchJson<EvolutionApiResponse>(species.evolution_chain.url, options);
    const stageNames = getThreeEvolutionStages(evolution.chain, searchedPokemon.name);

    stages = await Promise.all(
      stageNames.map((stageName) =>
        stageName === searchedPokemon.name
          ? Promise.resolve(toPokemonCardData(searchedPokemon, species))
          : fetchPokemonCard(stageName, options),
      ),
    );
  } catch (error) {
    if (error instanceof PokemonSearchError) throw error;
    if (error instanceof ApiRequestError && error.status === 404) {
      throw new PokemonSearchError(
        "This Pokémon exists, but some evolution data could not be loaded from PokéAPI. Please try again.",
      );
    }
    throw error;
  }

  const searchedIndex = stages.findIndex((stage) => stage.name === searchedPokemon.name);

  return {
    query: searchedPokemon.name,
    stages,
    activeStage: searchedIndex >= 0 ? searchedIndex : 0,
  };
}

/** Retrieves the PokéAPI catalogue used by the autocomplete control. */
export async function loadPokemonSuggestions(
  signal?: AbortSignal,
): Promise<NamedResource[]> {
  const response = await fetchJson<PokemonListResponse>(`${API_ROOT}/pokemon?limit=2000`, {
    signal,
  });

  return response.results.filter(
    (pokemon) => Boolean(pokemon.name) && pokemon.url.startsWith(`${API_ROOT}/pokemon/`),
  );
}

export function formatPokemonName(name: string): string {
  return name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function getStageLabel(index: number): string {
  return ["First form", "Second form", "Third form"][index] ?? `Stage ${index + 1}`;
}

export const POKEMON_TYPE_CLASSES: Record<string, string> = {
  fire: "border-red-400/30 bg-red-500/10 text-red-200",
  water: "border-sky-400/30 bg-sky-500/10 text-sky-200",
  grass: "border-emerald-400/30 bg-emerald-500/10 text-emerald-200",
  electric: "border-yellow-300/30 bg-yellow-400/10 text-yellow-100",
  psychic: "border-pink-400/30 bg-pink-500/10 text-pink-200",
  ice: "border-cyan-300/30 bg-cyan-400/10 text-cyan-100",
  dragon: "border-violet-400/30 bg-violet-500/10 text-violet-200",
  dark: "border-slate-400/30 bg-slate-500/10 text-slate-200",
  fairy: "border-fuchsia-300/30 bg-fuchsia-400/10 text-fuchsia-100",
  fighting: "border-orange-400/30 bg-orange-500/10 text-orange-200",
  poison: "border-purple-400/30 bg-purple-500/10 text-purple-200",
  ground: "border-amber-400/30 bg-amber-500/10 text-amber-200",
  flying: "border-indigo-400/30 bg-indigo-500/10 text-indigo-200",
  bug: "border-lime-400/30 bg-lime-500/10 text-lime-200",
  rock: "border-stone-400/30 bg-stone-500/10 text-stone-200",
  ghost: "border-purple-300/30 bg-purple-400/10 text-purple-100",
  steel: "border-slate-300/30 bg-slate-400/10 text-slate-100",
  normal: "border-neutral-300/25 bg-neutral-400/10 text-neutral-200",
};
