
/* =========================
   Shared API types
========================= */

export interface NamedApiResource {
  name: string;
  url: string;
}

export interface ApiLanguageRef {
  name: string;
  url?: string;
}

export interface LocalizedNameEntry {
  name: string;
  language: ApiLanguageRef;
}

export interface FlavorTextEntry {
  flavor_text: string;
  language: ApiLanguageRef;
}

export interface PokemonTypeSlot {
  slot: number;
  type: NamedApiResource;
}

export interface PokemonAbilitySlot {
  ability: NamedApiResource;
}

export interface PokemonStatEntry {
  base_stat: number;
  stat: NamedApiResource;
}

export interface PokemonSprites {
  other?: {
    "official-artwork"?: {
      front_default: string | null;
    };
  };
  front_default: string | null;
}

export interface PokemonCries {
  latest?: string;
  legacy?: string;
}

/* =========================
   Public result types
========================= */

export interface PokemonListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: NamedApiResource[];
}

export interface LocalizedPokemonAbility {
  name: string;
  description: string;
}

export interface LocalizedPokemonListItem {
  id: number;
  name: string;
  displayName: string;
  url: string;
  description: string;
  image: string;
  types: string[];
}

export interface LocalizedPokemonListResult {
  count: number;
  items: LocalizedPokemonListItem[];
}

export interface LocalizedPokemonDetail {
  id: number;
  name: string;
  displayName: string;
  description: string;
  image: string;
  cry: string;
  types: string[];
  abilities: LocalizedPokemonAbility[];
  stats: Array<{
    name: string;
    value: number;
  }>;
}

export interface LocalizedPokemonSkillItem {
  id: number;
  name: string;
  displayName: string;
  description: string;
}

export interface LocalizedPokemonSkillsResult {
  count: number;
  items: LocalizedPokemonSkillItem[];
}

/* =========================
   Raw API responses
========================= */

export interface PokemonSpeciesResponse {
  id: number;
  names: LocalizedNameEntry[];
  flavor_text_entries: FlavorTextEntry[];
}

export interface BasePokemonResponse {
  id: number;
  name: string;
  sprites: PokemonSprites;
  cries?: PokemonCries;
  types: PokemonTypeSlot[];
  abilities: PokemonAbilitySlot[];
  stats: PokemonStatEntry[];
}

export interface PokemonDetailResponse extends BasePokemonResponse {
  species: NamedApiResource;
}

export interface PokemonTypeResponse {
  pokemon: Array<{
    pokemon: NamedApiResource;
  }>;
}

export interface AbilityListResponse {
  count: number;
  results: NamedApiResource[];
}

export interface AbilityEffectEntry {
  short_effect: string;
  language: ApiLanguageRef;
}

export interface AbilityFlavorTextEntry {
  flavor_text: string;
  language: ApiLanguageRef;
}

export interface AbilityDetailResponse {
  id: number;
  name: string;
  names: LocalizedNameEntry[];
  effect_entries: AbilityEffectEntry[];
  flavor_text_entries?: AbilityFlavorTextEntry[];
}

