import PokemonExplorer from "@/components/pokemon-explorer";
import { loadPokemonExplorerData } from "@/lib/pokemon/api";
import type { PokemonExplorerData } from "@/lib/pokemon/types";

// Keep the initial example fresh without requesting PokéAPI on every page visit.
export const revalidate = 3600;

export default async function Home() {
  let initialData: PokemonExplorerData | null = null;

  try {
    initialData = await loadPokemonExplorerData("charizard", undefined, {
      revalidate: 3600,
    });
  } catch {
    // The client-side search remains available if PokéAPI is temporarily unreachable.
  }

  return (
    <main className="relative min-h-screen overflow-hidden px-4 pb-16 pt-7 sm:px-7 lg:px-10">
      <div aria-hidden="true" className="page-grid pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 top-20 h-80 w-80 rounded-full bg-red-700/10 blur-[110px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-[28rem] h-96 w-96 rounded-full bg-amber-500/[0.07] blur-[120px]" />

      <div className="relative mx-auto max-w-6xl">
        <header className="flex items-center justify-between border-b border-white/10 pb-5">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl border border-[#e7bd62]/40 bg-[#e7bd62]/10 text-xl text-[#e7bd62] shadow-[0_0_25px_rgba(231,189,98,0.12)]">
              ◈
            </div>
            <div>
              <p className="text-xs font-bold tracking-[0.28em] text-[#e7bd62]">POKÉMON ARCHIVE</p>
              <p className="mt-0.5 text-[10px] tracking-[0.23em] text-stone-500">EVOLUTION RESEARCH DIVISION</p>
            </div>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-[10px] font-semibold tracking-[0.18em] text-stone-400 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_9px_rgba(52,211,153,0.9)]" />
            LIVE DATABASE
          </div>
        </header>

        <section className="mx-auto max-w-3xl pb-8 pt-14 text-center sm:pt-20">
          <p className="mb-4 text-[11px] font-bold tracking-[0.42em] text-[#d7a84d]">THE EVOLUTION INDEX</p>
          <h1 className="text-4xl font-black uppercase leading-[0.98] tracking-[-0.045em] text-stone-100 sm:text-6xl">
            Discover their
            <span className="mt-2 block bg-gradient-to-r from-[#f5d98d] via-[#d9a94f] to-[#a82d29] bg-clip-text text-transparent">
              next form.
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-6 text-stone-400 sm:text-base">
            Search a Pokémon. Study its stats, uncover its Pokédex entry, and travel through its evolution stages.
          </p>
        </section>

        <PokemonExplorer initialData={initialData} />

        <footer className="mx-auto mt-9 flex max-w-5xl flex-col items-center justify-between gap-2 border-t border-white/[0.07] pt-5 text-center text-[9px] tracking-[0.14em] text-stone-600 sm:flex-row sm:text-left">
          <span>BUILT FOR CURIOUS TRAINERS</span>
          <span>POWERED BY POKÉAPI · NEXT.JS · REACT · TYPESCRIPT · TAILWIND CSS</span>
        </footer>
      </div>
    </main>
  );
}
