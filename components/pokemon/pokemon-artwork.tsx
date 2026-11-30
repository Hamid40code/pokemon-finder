"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type PokemonArtworkProps = {
  image: string | null;
  pokemonName: string;
  loading?: boolean;
};

const PLACEHOLDER_POKEMON = [
  { id: 1, name: "Bulbasaur" },
  { id: 4, name: "Charmander" },
  { id: 7, name: "Squirtle" },
  { id: 25, name: "Pikachu" },
  { id: 133, name: "Eevee" },
  { id: 150, name: "Mewtwo" },
] as const;

export default function PokemonArtwork({ image, pokemonName, loading = false }: PokemonArtworkProps) {
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const placeholder = PLACEHOLDER_POKEMON[placeholderIndex];

  useEffect(() => {
    if (isImageLoaded) return;

    const intervalId = window.setInterval(() => {
      setPlaceholderIndex((current) => (current + 1) % PLACEHOLDER_POKEMON.length);
    }, 2400);

    return () => window.clearInterval(intervalId);
  }, [isImageLoaded]);

  return (
    <div
      className="relative z-10 grid h-64 w-64 place-items-center sm:h-80 sm:w-80"
      role="img"
      aria-label={isImageLoaded ? `${pokemonName} official artwork` : `Loading ${pokemonName} artwork`}
      aria-busy={!isImageLoaded && Boolean(image)}
    >
      <div
        aria-hidden="true"
        className={`pokemon-placeholder absolute inset-3 grid place-items-center overflow-hidden rounded-full border border-white/10 bg-gradient-to-br from-[#777771]/20 via-[#343432]/35 to-[#85837d]/10 transition-opacity duration-500 ${isImageLoaded ? "opacity-0" : "opacity-100"}`}
      >
        <div className="shimmer absolute inset-0 rounded-full opacity-70" />
        <Image
          key={placeholder.id}
          src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${placeholder.id}.png`}
          alt=""
          aria-hidden="true"
          width={260}
          height={260}
          sizes="260px"
          unoptimized
          className="pokemon-placeholder-art relative h-[82%] w-[82%] object-contain"
        />
        <span className="absolute bottom-5 rounded-full border border-white/10 bg-black/45 px-3 py-1 text-[8px] font-bold tracking-[0.2em] text-stone-400">
          {placeholder.name.toUpperCase()}
        </span>
      </div>

      {image && !imageFailed && (
        <Image
          src={image}
          alt=""
          aria-hidden="true"
          width={320}
          height={320}
          sizes="(max-width: 640px) 256px, 320px"
          unoptimized
          onLoad={() => setIsImageLoaded(true)}
          onError={() => setImageFailed(true)}
          className={`pokemon-art relative z-20 h-64 w-64 object-contain transition-opacity duration-500 sm:h-80 sm:w-80 ${isImageLoaded ? "opacity-100" : "opacity-0"}`}
        />
      )}

      {!isImageLoaded && (
        <span className="absolute bottom-0 z-30 rounded-full border border-white/10 bg-[#151513]/85 px-3 py-1.5 text-[8px] font-bold tracking-[0.2em] text-stone-500 backdrop-blur">
          {imageFailed ? "ARTWORK UNAVAILABLE" : loading ? "SCANNING POKÉMON" : "FETCHING ARTWORK"}
        </span>
      )}
    </div>
  );
}
