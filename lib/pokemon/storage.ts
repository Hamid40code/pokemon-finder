import type { PersistedExplorerState, PokemonCardData } from "@/lib/pokemon/types";

export const EXPLORER_STORAGE_KEY = "pokemon-evolution-explorer-state-v1";

function isPokemonCardData(value: unknown): value is PokemonCardData {
  if (!value || typeof value !== "object") return false;

  const pokemon = value as Record<string, unknown>;
  return (
    typeof pokemon.id === "number" &&
    typeof pokemon.name === "string" &&
    (typeof pokemon.image === "string" || pokemon.image === null) &&
    typeof pokemon.hp === "number" &&
    Array.isArray(pokemon.types) &&
    pokemon.types.every((type) => typeof type === "string") &&
    typeof pokemon.description === "string" &&
    typeof pokemon.genus === "string"
  );
}

export function isPersistedExplorerState(value: unknown): value is PersistedExplorerState {
  if (!value || typeof value !== "object") return false;

  const saved = value as Record<string, unknown>;
  return (
    saved.version === 1 &&
    typeof saved.query === "string" &&
    Array.isArray(saved.stages) &&
    saved.stages.length >= 1 &&
    saved.stages.length <= 3 &&
    saved.stages.every(isPokemonCardData) &&
    typeof saved.activeStage === "number" &&
    Number.isInteger(saved.activeStage) &&
    saved.activeStage >= 0 &&
    saved.activeStage < saved.stages.length
  );
}
