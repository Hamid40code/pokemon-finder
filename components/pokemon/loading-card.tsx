import PokemonArtwork from "@/components/pokemon/pokemon-artwork";

export default function LoadingCard() {
  return (
    <div className="panel-glow grid min-h-[470px] overflow-hidden rounded-[2rem] border border-[#b9914d]/20 bg-[#11110f]/90 lg:grid-cols-2">
      <div className="relative m-6 flex min-h-[280px] items-center justify-center overflow-hidden rounded-[1.5rem] border border-white/[0.06] bg-[radial-gradient(ellipse_at_50%_55%,rgba(130,130,125,0.12),transparent_68%)] lg:m-8">
        <div aria-hidden="true" className="absolute h-[75%] w-[75%] rounded-full border border-white/[0.07]" />
        <div aria-hidden="true" className="absolute h-[58%] w-[58%] rounded-full border border-dashed border-white/[0.08]" />
        <PokemonArtwork image={null} pokemonName="Pokémon" loading />
      </div>
      <div className="flex flex-col justify-center gap-5 p-8">
        <div className="shimmer h-3 w-28 rounded-full bg-white/[0.05]" />
        <div className="shimmer h-10 w-3/4 rounded-lg bg-white/[0.05]" />
        <div className="shimmer h-3 w-1/3 rounded-full bg-white/[0.05]" />
        <div className="mt-5 space-y-3">
          <div className="shimmer h-2 w-full rounded-full bg-white/[0.05]" />
          <div className="shimmer h-2 w-4/5 rounded-full bg-white/[0.05]" />
        </div>
        <div className="mt-5 grid grid-cols-3 gap-2">
          <div className="shimmer h-20 rounded-xl bg-white/[0.05]" />
          <div className="shimmer h-20 rounded-xl bg-white/[0.05]" />
          <div className="shimmer h-20 rounded-xl bg-white/[0.05]" />
        </div>
      </div>
    </div>
  );
}
