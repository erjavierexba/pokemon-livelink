/* =========================
   Generic helpers
========================= */

import { BASE_URL } from "../config/apiUrl";
import type {
  LocalizedNameEntry,
  ApiLanguageRef,
  PokemonSpeciesResponse,
  FlavorTextEntry,
  BasePokemonResponse,
  LocalizedPokemonAbility,
  AbilityDetailResponse,
  LocalizedPokemonDetail,
  PokemonDetailResponse,
  NamedApiResource,
  LocalizedPokemonListItem,
  LocalizedPokemonSkillItem,
} from "../types/pokemonTypes";

/**
 * Fetches a JSON resource and returns it typed as `T`.
 *
 * Steps:
 * 1. Performs a `fetch` request to the given URL.
 * 2. Checks whether the HTTP response is successful.
 * 3. Throws a descriptive error if the request failed.
 * 4. Parses and returns the JSON body.
 *
 * @template T Expected JSON response shape.
 * @param {string} url URL to request.
 * @returns {Promise<T>} Parsed JSON response.
 * @throws {Error} When the response is not OK.
 */
export async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);

  // If the server answered with an error status, fail early with context.
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${response.statusText}`);
  }

  // Parse the body as JSON and cast it to the expected generic type.
  return response.json() as Promise<T>;
}

/**
 * Returns the best localized name from a list of localized entries.
 *
 * Priority order:
 * 1. Requested language
 * 2. English
 * 3. Provided fallback
 *
 * @param {LocalizedNameEntry[]} names Localized names array.
 * @param {string} language Preferred language code.
 * @param {string} fallback Fallback text if no localized name exists.
 * @returns {string} Best available localized name.
 */
export function getLocalizedName(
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

/**
 * Returns localized text from an array of entries using a custom extractor.
 *
 * Priority order:
 * 1. Requested language
 * 2. English
 * 3. Fallback string
 *
 * Steps:
 * 1. Search an entry matching the requested language.
 * 2. If found, extract its text with the provided callback.
 * 3. Otherwise search for an English entry.
 * 4. If still not found, return the fallback.
 *
 * @template T Entry type that must contain a `language` field.
 * @param {T[]} entries Source entries.
 * @param {string} language Preferred language code.
 * @param {(entry: T) => string} extractor Function used to extract the desired text.
 * @param {string} [fallback=""] Value returned if no entry matches.
 * @returns {string} Best available localized text.
 */
export function getLocalizedText<T extends { language: ApiLanguageRef }>(
  entries: T[],
  language: string,
  extractor: (entry: T) => string,
  fallback = ""
): string {
  const localizedEntry = entries.find(
    (entry) => entry.language.name === language
  );
  if (localizedEntry) {
    return extractor(localizedEntry);
  }

  const englishEntry = entries.find((entry) => entry.language.name === "en");
  if (englishEntry) {
    return extractor(englishEntry);
  }

  return fallback;
}

/**
 * Fetches a Pokémon species resource from its raw URL.
 *
 * @param {string} url Species endpoint URL.
 * @returns {Promise<PokemonSpeciesResponse>} Species payload.
 */
export async function getPokemonSpeciesByUrl(
  url: string
): Promise<PokemonSpeciesResponse> {
  return fetchJson<PokemonSpeciesResponse>(url);
}

/* =========================
   Pokemon helpers
========================= */

/**
 * Extracts a Pokémon ID from a PokéAPI-style Pokémon URL.
 *
 * Accepted example:
 * - `https://pokeapi.co/api/v2/pokemon/25/`
 *
 * @param {string} url Pokémon resource URL.
 * @returns {number} Extracted Pokémon ID.
 * @throws {Error} When the URL does not contain a valid Pokémon ID.
 */
export function extractPokemonIdFromUrl(url: string): number {
  const match = url.match(/\/pokemon\/(\d+)\/?$/);

  if (!match) {
    throw new Error(`Cannot extract pokemon id from url: ${url}`);
  }

  return Number(match[1]);
}

/**
 * Gets the best available localized flavor text and normalizes formatting.
 *
 * Steps:
 * 1. Reuse `getLocalizedText` to find the best flavor text.
 * 2. Replace form-feed characters (`\f`) with spaces.
 * 3. Replace line breaks (`\n`) with spaces.
 * 4. Trim surrounding whitespace.
 *
 * @param {FlavorTextEntry[]} entries Flavor text entries.
 * @param {string} language Preferred language code.
 * @returns {string} Normalized flavor text.
 */
export function getFlavorText(
  entries: FlavorTextEntry[],
  language: string
): string {
  const text = getLocalizedText(entries, language, (entry) => entry.flavor_text, "");

  return text.replace(/\f/g, " ").replace(/\n/g, " ").trim();
}

/**
 * Returns the best available Pokémon image URL.
 *
 * Priority order:
 * 1. Official artwork
 * 2. Default front sprite
 * 3. Empty string
 *
 * @param {BasePokemonResponse} pokemon Pokémon payload.
 * @returns {string} Best available image URL.
 */
export function getPokemonImage(pokemon: BasePokemonResponse): string {
  return (
    pokemon.sprites.other?.["official-artwork"]?.front_default ??
    pokemon.sprites.front_default ??
    ""
  );
}

/**
 * Returns the best available Pokémon cry URL.
 *
 * Priority order:
 * 1. Latest cry
 * 2. Legacy cry
 * 3. Empty string
 *
 * @param {BasePokemonResponse} pokemon Pokémon payload.
 * @returns {string} Best available cry URL.
 */
export function getPokemonCry(pokemon: BasePokemonResponse): string {
  return pokemon.cries?.latest ?? pokemon.cries?.legacy ?? "";
}

/**
 * Returns Pokémon type names sorted by slot.
 *
 * Steps:
 * 1. Clone the array to avoid mutating the original input.
 * 2. Sort type entries by `slot`.
 * 3. Map the sorted entries to their type names.
 *
 * @param {BasePokemonResponse} pokemon Pokémon payload.
 * @returns {string[]} Sorted type names.
 */
export function getPokemonTypes(pokemon: BasePokemonResponse): string[] {
  return pokemon.types
    .slice()
    .sort((a, b) => a.slot - b.slot)
    .map((entry) => entry.type.name);
}

/**
 * Fetches and builds localized ability data for a Pokémon.
 *
 * Steps:
 * 1. Iterate over every ability entry in the Pokémon payload.
 * 2. Extract the ability ID from its URL.
 * 3. Fetch the full ability detail.
 * 4. Resolve a localized display name.
 * 5. Resolve a localized description.
 * 6. Return all abilities in parallel via `Promise.all`.
 *
 * @param {BasePokemonResponse} pokemon Pokémon payload.
 * @param {string} language Preferred language code.
 * @returns {Promise<LocalizedPokemonAbility[]>} Localized ability list.
 */
export async function getPokemonAbilities(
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

/**
 * Maps raw Pokémon stats into a localized UI-friendly structure.
 *
 * Steps:
 * 1. Iterate over each raw stat entry.
 * 2. Translate the stat label using the provided translator function.
 * 3. Keep the original base stat value.
 *
 * @param {BasePokemonResponse} pokemon Pokémon payload.
 * @param {(key: string, fallback: string) => string} t Translation function.
 * @returns {LocalizedPokemonDetail["stats"]} Localized stats array.
 */
export function getPokemonStats(
  pokemon: BasePokemonResponse,
  t: (key: string, fallback: string) => string
): LocalizedPokemonDetail["stats"] {
  return pokemon.stats.map((entry) => ({
    name: t(`PokemonStats.${entry.stat.name}`, entry.stat.name),
    value: entry.base_stat,
  }));
}

/**
 * Fetches Pokémon detail by ID or name.
 *
 * @param {number | string} id Pokémon ID or name.
 * @returns {Promise<PokemonDetailResponse>} Pokémon detail payload.
 */
export async function getPokemonDetail(
  id: number | string
): Promise<PokemonDetailResponse> {
  return fetchJson<PokemonDetailResponse>(`${BASE_URL}/pokemon/${id}`);
}

/**
 * Builds a localized Pokémon list item combining:
 * - the base Pokémon resource
 * - the Pokémon detail response
 * - the Pokémon species response
 *
 * Steps:
 * 1. Extract Pokémon ID from the list resource URL.
 * 2. Fetch detailed Pokémon data.
 * 3. Fetch species data using the species URL from the detail payload.
 * 4. Build the final localized list item with:
 *    - localized display name
 *    - normalized flavor text
 *    - preferred image
 *    - sorted types
 *
 * @param {NamedApiResource} pokemon Base Pokémon list resource.
 * @param {string} language Preferred language code.
 * @returns {Promise<LocalizedPokemonListItem>} Localized Pokémon list item.
 */
export async function buildLocalizedPokemonListItem(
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

/**
 * Extracts an ability ID from a PokéAPI-style ability URL.
 *
 * Accepted example:
 * - `https://pokeapi.co/api/v2/ability/65/`
 *
 * @param {string} url Ability resource URL.
 * @returns {number} Extracted ability ID.
 * @throws {Error} When the URL does not contain a valid ability ID.
 */
export function extractAbilityIdFromUrl(url: string): number {
  const match = url.match(/\/ability\/(\d+)\/?$/);

  if (!match) {
    throw new Error(`Cannot extract ability id from url: ${url}`);
  }

  return Number(match[1]);
}

/**
 * Normalizes API text formatting.
 *
 * The PokéAPI often returns text with:
 * - `\f` form-feed characters
 * - `\n` line breaks
 *
 * This helper converts them into regular spaces and trims the result.
 *
 * @param {string} text Raw API text.
 * @returns {string} Cleaned text.
 */
export function normalizeApiText(text: string): string {
  return text.replace(/\f/g, " ").replace(/\n/g, " ").trim();
}

/**
 * Returns the best available ability description.
 *
 * Priority order:
 * 1. `short_effect` in requested language
 * 2. `flavor_text` in requested language
 * 3. `short_effect` in English
 * 4. `flavor_text` in English
 * 5. Empty string
 *
 * Every returned text is normalized before being returned.
 *
 * @param {AbilityDetailResponse} ability Ability detail payload.
 * @param {string} language Preferred language code.
 * @returns {string} Best available ability description.
 */
export function getAbilityDescription(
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

/**
 * Builds a localized ability item for UI usage.
 *
 * Steps:
 * 1. Extract ability ID from the resource URL.
 * 2. Fetch full ability detail.
 * 3. Resolve localized display name.
 * 4. Resolve best available description.
 * 5. Return a compact UI-friendly object.
 *
 * @param {NamedApiResource} ability Base ability resource.
 * @param {string} language Preferred language code.
 * @returns {Promise<LocalizedPokemonSkillItem>} Localized ability item.
 */
export async function buildLocalizedAbilityItem(
  ability: NamedApiResource,
  language: string
): Promise<LocalizedPokemonSkillItem> {
  const id = extractAbilityIdFromUrl(ability.url);
  const detail = await fetchJson<AbilityDetailResponse>(`${BASE_URL}/ability/${id}`);

  return {
    id,
    name: ability.name,
    displayName: getLocalizedName(detail.names, language, ability.name),
    description: getAbilityDescription(detail, language),
  };
}