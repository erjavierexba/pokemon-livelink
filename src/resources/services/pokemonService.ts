const BASE_URL = "https://pokeapi.co/api/v2";

/* =========================
   Shared API types
========================= */

interface NamedApiResource {
  name: string;
  url: string;
}

interface ApiLanguageRef {
  name: string;
  url?: string;
}

interface LocalizedNameEntry {
  name: string;
  language: ApiLanguageRef;
}

interface FlavorTextEntry {
  flavor_text: string;
  language: ApiLanguageRef;
}

interface PokemonTypeSlot {
  slot: number;
  type: NamedApiResource;
}

interface PokemonAbilitySlot {
  ability: NamedApiResource;
}

interface PokemonStatEntry {
  base_stat: number;
  stat: NamedApiResource;
}

interface PokemonSprites {
  other?: {
    "official-artwork"?: {
      front_default: string | null;
    };
  };
  front_default: string | null;
}

interface PokemonCries {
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

interface PokemonSpeciesResponse {
  id: number;
  names: LocalizedNameEntry[];
  flavor_text_entries: FlavorTextEntry[];
}

interface BasePokemonResponse {
  id: number;
  name: string;
  sprites: PokemonSprites;
  cries?: PokemonCries;
  types: PokemonTypeSlot[];
  abilities: PokemonAbilitySlot[];
  stats: PokemonStatEntry[];
}

interface PokemonDetailResponse extends BasePokemonResponse {
  species: NamedApiResource;
}

interface PokemonTypeResponse {
  pokemon: Array<{
    pokemon: NamedApiResource;
  }>;
}

interface AbilityListResponse {
  count: number;
  results: NamedApiResource[];
}

interface AbilityEffectEntry {
  short_effect: string;
  language: ApiLanguageRef;
}

interface AbilityFlavorTextEntry {
  flavor_text: string;
  language: ApiLanguageRef;
}

interface AbilityDetailResponse {
  id: number;
  name: string;
  names: LocalizedNameEntry[];
  effect_entries: AbilityEffectEntry[];
  flavor_text_entries?: AbilityFlavorTextEntry[];
}
/* =========================
   Generic helpers
========================= */

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}

function getLocalizedName(
  names: LocalizedNameEntry[],
  language: string,
  fallback: string
): string {
  return (
    names.find((entry) => entry.language.name === language)?.name ??
    names.find((entry) => entry.language.name === "en")?.name ??
    fallback
  );
}

function getLocalizedText<T extends { language: ApiLanguageRef }>(
  entries: T[],
  language: string,
  extractor: (entry: T) => string,
  fallback = ""
): string {
  const localizedEntry = entries.find((entry) => entry.language.name === language);
  if (localizedEntry) {
    return extractor(localizedEntry);
  }

  const englishEntry = entries.find((entry) => entry.language.name === "en");
  if (englishEntry) {
    return extractor(englishEntry);
  }

  return fallback;
}

async function getPokemonSpeciesByUrl(url: string): Promise<PokemonSpeciesResponse> {
  return fetchJson<PokemonSpeciesResponse>(url);
}

/* =========================
   Pokemon helpers
========================= */

function extractPokemonIdFromUrl(url: string): number {
  const match = url.match(/\/pokemon\/(\d+)\/?$/);

  if (!match) {
    throw new Error(`Cannot extract pokemon id from url: ${url}`);
  }

  return Number(match[1]);
}

function getFlavorText(entries: FlavorTextEntry[], language: string): string {
  const text = getLocalizedText(
    entries,
    language,
    (entry) => entry.flavor_text,
    ""
  );

  return text.replace(/\f/g, " ").replace(/\n/g, " ").trim();
}

function getPokemonImage(pokemon: BasePokemonResponse): string {
  return (
    pokemon.sprites.other?.["official-artwork"]?.front_default ??
    pokemon.sprites.front_default ??
    ""
  );
}

function getPokemonCry(pokemon: BasePokemonResponse): string {
  return pokemon.cries?.latest ?? pokemon.cries?.legacy ?? "";
}

function getPokemonTypes(pokemon: BasePokemonResponse): string[] {
  return pokemon.types
    .slice()
    .sort((a, b) => a.slot - b.slot)
    .map((entry) => entry.type.name);
}

async function getPokemonAbilities(
  pokemon: BasePokemonResponse,
  language: string
): Promise<LocalizedPokemonAbility[]> {
  return Promise.all(
    pokemon.abilities.map(async (entry) => {
      const abilityDetail = await fetchJson<AbilityDetailResponse>(
        `${BASE_URL}/ability/${extractAbilityIdFromUrl(entry.ability.url)}`
      );

      return {
        name: getLocalizedName(
          abilityDetail.names,
          language,
          entry.ability.name
        ),
        description: getAbilityDescription(abilityDetail, language),
      };
    })
  );
}

function getPokemonStats(
  pokemon: BasePokemonResponse,
  t: (key: string, fallback: string) => string
): LocalizedPokemonDetail["stats"] {
  return pokemon.stats.map((entry) => ({
    name: t(
      `PokemonStats.${entry.stat.name}`,
      entry.stat.name
    ),
    value: entry.base_stat,
  }));
}

async function getPokemonDetail(id: number | string): Promise<PokemonDetailResponse> {
  return fetchJson<PokemonDetailResponse>(`${BASE_URL}/pokemon/${id}`);
}

async function buildLocalizedPokemonListItem(
  pokemon: NamedApiResource,
  language: string
): Promise<LocalizedPokemonListItem> {
  const id = extractPokemonIdFromUrl(pokemon.url);

  const detail = await getPokemonDetail(id);
  const species = await getPokemonSpeciesByUrl(detail.species.url);

  return {
    id: detail.id,
    name: pokemon.name,
    displayName: getLocalizedName(species.names, language, pokemon.name),
    url: pokemon.url,
    description: getFlavorText(species.flavor_text_entries, language),
    image: getPokemonImage(detail),
    types: getPokemonTypes(detail),
  };
}

/* =========================
   Skills helpers
========================= */

function extractAbilityIdFromUrl(url: string): number {
  const match = url.match(/\/ability\/(\d+)\/?$/);

  if (!match) {
    throw new Error(`Cannot extract ability id from url: ${url}`);
  }

  return Number(match[1]);
}

function normalizeApiText(text: string): string {
  return text.replace(/\f/g, " ").replace(/\n/g, " ").trim();
}

function getAbilityDescription(
  ability: AbilityDetailResponse,
  language: string
): string {
  const localizedEffect = ability.effect_entries.find(
    (entry) => entry.language.name === language
  );
  if (localizedEffect?.short_effect) {
    return normalizeApiText(localizedEffect.short_effect);
  }

  const localizedFlavor = ability.flavor_text_entries?.find(
    (entry) => entry.language.name === language
  );
  if (localizedFlavor?.flavor_text) {
    return normalizeApiText(localizedFlavor.flavor_text);
  }

  const englishEffect = ability.effect_entries.find(
    (entry) => entry.language.name === "en"
  );
  if (englishEffect?.short_effect) {
    return normalizeApiText(englishEffect.short_effect);
  }

  const englishFlavor = ability.flavor_text_entries?.find(
    (entry) => entry.language.name === "en"
  );
  if (englishFlavor?.flavor_text) {
    return normalizeApiText(englishFlavor.flavor_text);
  }

  return "";
}

async function buildLocalizedAbilityItem(
  ability: NamedApiResource,
  language: string
): Promise<LocalizedPokemonSkillItem> {
  const id = extractAbilityIdFromUrl(ability.url);
  const detail = await fetchJson<AbilityDetailResponse>(
    `${BASE_URL}/ability/${id}`
  );

  return {
    id,
    name: ability.name,
    displayName: getLocalizedName(detail.names, language, ability.name),
    description: getAbilityDescription(detail, language),
  };
}

/* =========================
   Public service methods
========================= */

export async function getPokemonList(
  limit = 20,
  offset = 0
): Promise<PokemonListResponse> {
  return fetchJson<PokemonListResponse>(
    `${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`
  );
}

export async function getLocalizedPokemonList(
  language: string,
  limit = 20,
  offset = 0
): Promise<LocalizedPokemonListResult> {
  const list = await getPokemonList(limit, offset);

  const items = await Promise.all(
    list.results.map((pokemon) => buildLocalizedPokemonListItem(pokemon, language))
  );

  return {
    count: list.count,
    items,
  };
}

export async function getLocalizedPokemonDetail(
  language: string,
  id: number | string
): Promise<LocalizedPokemonDetail> {
  const detail = await getPokemonDetail(id);
  const species = await getPokemonSpeciesByUrl(detail.species.url);
  const abilities = await getPokemonAbilities(detail, language);

  return {
    id: detail.id,
    name: detail.name,
    displayName: getLocalizedName(species.names, language, detail.name),
    description: getFlavorText(species.flavor_text_entries, language),
    image: getPokemonImage(detail),
    cry: getPokemonCry(detail),
    types: getPokemonTypes(detail),
    abilities,
    stats: getPokemonStats(detail, (key, _fallback) => key),
  };
}

export async function getLocalizedPokemonListByType(
  language: string,
  type: string
): Promise<LocalizedPokemonListItem[]> {
  const normalizedType = type.trim().toLowerCase();

  if (!normalizedType) {
    return [];
  }

  const response = await fetchJson<PokemonTypeResponse>(
    `${BASE_URL}/type/${normalizedType}`
  );

  return Promise.all(
    response.pokemon.map((entry) =>
      buildLocalizedPokemonListItem(entry.pokemon, language)
    )
  );
}

export async function getLocalizedPokemonSkills(
  language: string,
  limit = 20,
  offset = 0
): Promise<LocalizedPokemonSkillsResult> {
  const list = await fetchJson<AbilityListResponse>(
    `${BASE_URL}/ability?limit=${limit}&offset=${offset}`
  );

  const items = await Promise.all(
    list.results.map((ability) => buildLocalizedAbilityItem(ability, language))
  );

  return {
    count: list.count,
    items,
  };
}