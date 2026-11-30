export type NamedResource = {
  name: string;
  url: string;
};

export type PokemonCardData = {
  id: number;
  name: string;
  image: string | null;
  hp: number;
  types: string[];
  description: string;
  genus: string;
};

export type PokemonExplorerData = {
  query: string;
  stages: PokemonCardData[];
  activeStage: number;
};

export type PersistedExplorerState = PokemonExplorerData & {
  version: 1;
};
