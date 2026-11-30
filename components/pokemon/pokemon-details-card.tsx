import PokemonArtwork from "@/components/pokemon/pokemon-artwork";
import {
  formatPokemonName,
  getStageLabel,
  POKEMON_TYPE_CLASSES,
} from "@/lib/pokemon/api";
import type { PokemonCardData } from "@/lib/pokemon/types";

type PokemonDetailsCardProps = {
  stages: PokemonCardData[];
  activeStage: number;
  onStageChange: (index: number) => void;
};

export default function PokemonDetailsCard({
  stages,
  activeStage,
  onStageChange,
}: PokemonDetailsCardProps) {
  const activePokemon = stages[activeStage];
  if (!activePokemon) return null;

  return (
    <article className="panel-glow enter-card overflow-hidden rounded-[2rem] border border-[#b9914d]/25 bg-gradient-to-br from-[#171612] via-[#10100f] to-[#15100f]">
      <div className="grid lg:grid-cols-[0.92fr_1.08fr]">
        <div className="relative flex min-h-[300px] items-center justify-center overflow-hidden border-b border-white/[0.07] bg-[radial-gradient(ellipse_at_50%_55%,rgba(194,151,71,0.11),transparent_65%)] px-5 py-8 lg:min-h-[480px] lg:border-b-0 lg:border-r">
          <div aria-hidden="true" className="pokemon-aura absolute aspect-square w-[82%] max-w-[390px] rounded-full" />
          <div aria-hidden="true" className="absolute h-[65%] w-[65%] rounded-full border border-[#d8ad5c]/10" />
          <div aria-hidden="true" className="absolute h-[51%] w-[51%] rounded-full border border-dashed border-[#d8ad5c]/15" />
          <div className="absolute left-6 top-6 flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-stone-500">
            <span className="h-1.5 w-1.5 rounded-full bg-[#d8ad5c]" />
            SPECIMEN #{String(activePokemon.id).padStart(4, "0")}
          </div>
          <div className="absolute right-6 top-6 rounded-full border border-[#d8ad5c]/25 bg-black/30 px-3 py-1.5 text-[9px] font-bold tracking-[0.18em] text-[#e8c77e]">
            {getStageLabel(activeStage).toUpperCase()}
          </div>
          <PokemonArtwork
            key={activePokemon.name}
            image={activePokemon.image}
            pokemonName={formatPokemonName(activePokemon.name)}
          />
          <div className="absolute bottom-6 left-0 right-0 text-center text-[9px] font-semibold tracking-[0.32em] text-stone-600">
            POKÉMON DATABASE / VERIFIED ENTRY
          </div>
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-9 lg:p-10">
          <div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-[10px] font-bold tracking-[0.28em] text-[#d8ad5c]">FIELD REPORT</p>
              <span className="rounded-full border border-red-400/20 bg-red-500/[0.07] px-3 py-1 text-[9px] font-bold tracking-[0.17em] text-red-200">
                POKÉDEX ENTRY
              </span>
            </div>
            <h2 className="mt-5 text-4xl font-black capitalize tracking-[-0.04em] text-stone-100 sm:text-5xl">
              {formatPokemonName(activePokemon.name)}
            </h2>
            <p className="mt-2 text-sm text-stone-500">{activePokemon.genus}</p>

            <div className="mt-7">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-[0.22em] text-stone-400">HEALTH POINTS</span>
                <span className="font-mono text-sm font-bold text-[#efcd82]">
                  {activePokemon.hp} <span className="text-[10px] text-stone-500">HP</span>
                </span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-white/[0.07]"
                role="meter"
                aria-label="HP"
                aria-valuemin={0}
                aria-valuemax={255}
                aria-valuenow={activePokemon.hp}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#a62d2b] via-[#d99543] to-[#edcf82] transition-[width] duration-700"
                  style={{ width: `${Math.min(100, Math.max(5, (activePokemon.hp / 255) * 100))}%` }}
                />
              </div>
            </div>

            <div className="mt-6">
              <p className="mb-3 text-[10px] font-bold tracking-[0.22em] text-stone-400">ELEMENTAL TYPE</p>
              <div className="flex flex-wrap gap-2">
                {activePokemon.types.map((type) => (
                  <span
                    key={type}
                    className={`rounded-lg border px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] ${POKEMON_TYPE_CLASSES[type] ?? "border-white/15 bg-white/5 text-stone-200"}`}
                  >
                    {type}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-7 border-l-2 border-[#b88a3c]/70 pl-4">
              <p className="mb-2 text-[10px] font-bold tracking-[0.22em] text-[#d8ad5c]">POKÉDEX NOTES</p>
              <p className="text-sm leading-7 text-stone-400">{activePokemon.description}</p>
            </div>
          </div>

          <div className="mt-9 border-t border-white/10 pt-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[10px] font-bold tracking-[0.22em] text-stone-400">EVOLUTION SEQUENCE</p>
              <span className="text-[9px] tracking-[0.12em] text-stone-600">SELECT A STAGE</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2].map((index) => {
                const pokemon = stages[index];
                const isActive = activeStage === index;

                return (
                  <button
                    key={pokemon?.name ?? `stage-${index}`}
                    type="button"
                    disabled={!pokemon}
                    onClick={() => onStageChange(index)}
                    aria-pressed={isActive}
                    className={`stage-button min-h-[82px] rounded-xl border px-2 py-3 text-center disabled:cursor-not-allowed disabled:opacity-30 ${isActive ? "border-[#d8ad5c]/65 bg-[#d8ad5c]/10 shadow-[inset_0_0_22px_rgba(216,173,92,0.08),0_0_20px_rgba(216,173,92,0.07)]" : "border-white/10 bg-white/[0.025] hover:border-[#d8ad5c]/35 hover:bg-white/[0.05]"}`}
                  >
                    <span className={`block text-[9px] font-bold tracking-[0.12em] ${isActive ? "text-[#e8c77e]" : "text-stone-500"}`}>
                      STAGE 0{index + 1}
                    </span>
                    <span className={`mt-2 block truncate text-[11px] font-bold capitalize ${isActive ? "text-stone-100" : "text-stone-400"}`}>
                      {pokemon ? formatPokemonName(pokemon.name) : "Not available"}
                    </span>
                  </button>
                );
              })}
            </div>
            {stages.length < 3 && (
              <p className="mt-3 text-[10px] leading-5 text-stone-600">
                This evolution line has {stages.length} available {stages.length === 1 ? "form" : "forms"}. Unavailable stages are disabled.
              </p>
            )}
            {stages.length === 3 && stages[0].name === "eevee" && (
              <p className="mt-3 text-[10px] leading-5 text-stone-600">
                Eevee has several possible evolutions. The buttons preview different forms from its evolution family.
              </p>
            )}
          </div>
        </div>
      </div>
      <div className="gold-line h-px w-full opacity-60" />
      <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-4 text-[9px] font-semibold tracking-[0.18em] text-stone-600 sm:px-9">
        <span>DATA SOURCE: POKÉAPI</span>
        <span>TRAINER ARCHIVE · EST. 2026</span>
      </div>
    </article>
  );
}
