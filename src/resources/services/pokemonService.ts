import { BASE_URL } from "../config/apiUrl";
import {
  fetchJson,
  buildLocalizedPokemonListItem,
  getPokemonDetail,
  getPokemonSpeciesByUrl,
  getPokemonAbilities,
  getLocalizedName,
  getFlavorText,
  getPokemonImage,
  getPokemonCry,
  getPokemonTypes,
  getPokemonStats,
  buildLocalizedAbilityItem,
} from "../helpers/pokemonHelpers";
import type {
  PokemonListResponse,
  LocalizedPokemonListResult,
  LocalizedPokemonDetail,
  LocalizedPokemonListItem,
  PokemonTypeResponse,
  LocalizedPokemonSkillsResult,
  AbilityListResponse,
} from "../types/pokemonTypes";

/**
 * Fetches a paginated raw Pokémon list from the API.
 *
 * Steps:
 * 1. Build the `/pokemon` endpoint including `limit` and `offset`.
 * 2. Request the data through `fetchJson`.
 * 3. Return the raw API response unchanged.
 *
 * @param {number} [limit=20] Maximum number of Pokémon to retrieve.
 * @param {number} [offset=0] Pagination offset.
 * @returns {Promise<PokemonListResponse>} Raw paginated Pokémon list.
 */
export async function getPokemonList(
  limit = 20,
  offset = 0
): Promise<PokemonListResponse> {
  return fetchJson<PokemonListResponse>(
    `${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`
  );
}

/**
 * Fetches a paginated Pokémon list and converts every item into a localized UI-friendly structure.
 *
 * Steps:
 * 1. Fetch the raw paginated Pokémon list.
 * 2. Iterate over the raw results.
 * 3. Build each localized Pokémon list item in parallel.
 * 4. Return the final localized list preserving the original total count.
 *
 * @param {string} language Preferred language code.
 * @param {number} [limit=20] Maximum number of Pokémon to retrieve.
 * @param {number} [offset=0] Pagination offset.
 * @returns {Promise<LocalizedPokemonListResult>} Localized paginated Pokémon list.
 */
export async function getLocalizedPokemonList(
  language: string,
  limit = 20,
  offset = 0
): Promise<LocalizedPokemonListResult> {
  const list = await getPokemonList(limit, offset);

  const items = await Promise.all(
    list.results.map((pokemon) =>
      buildLocalizedPokemonListItem(pokemon, language)
    )
  );

  return {
    count: list.count,
    items,
  };
}

/**
 * Fetches and builds a fully localized Pokémon detail object.
 *
 * Steps:
 * 1. Fetch the Pokémon detail by id or name.
 * 2. Fetch the species resource using the species URL from the detail response.
 * 3. Fetch and localize the Pokémon abilities.
 * 4. Build a final UI-friendly object containing:
 *    - localized display name
 *    - localized description
 *    - preferred image
 *    - preferred cry
 *    - sorted type names
 *    - localized abilities
 *    - mapped stats
 *
 * Note:
 * Stats are mapped using a translator function that returns the key itself.
 * This means the consumer can translate those stat keys later in the UI layer.
 *
 * @param {string} language Preferred language code.
 * @param {number | string} id Pokémon id or name.
 * @returns {Promise<LocalizedPokemonDetail>} Localized Pokémon detail.
 */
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

/**
 * Fetches all Pokémon belonging to a given type and converts them into localized list items.
 *
 * Steps:
 * 1. Normalize the incoming type by trimming spaces and converting to lowercase.
 * 2. If the normalized type is empty, return an empty array immediately.
 * 3. Fetch the `/type/{type}` resource.
 * 4. Iterate through the Pokémon entries in that type.
 * 5. Build each localized Pokémon list item in parallel.
 *
 * @param {string} language Preferred language code.
 * @param {string} type Pokémon type to filter by.
 * @returns {Promise<LocalizedPokemonListItem[]>} Localized Pokémon list for the given type.
 */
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

/**
 * Fetches a paginated ability list and converts it into localized skill items.
 *
 * Steps:
 * 1. Fetch the raw paginated ability list.
 * 2. Iterate over all ability resources in the response.
 * 3. Build each localized ability item in parallel.
 * 4. Return the localized result preserving the original total count.
 *
 * @param {string} language Preferred language code.
 * @param {number} [limit=20] Maximum number of abilities to retrieve.
 * @param {number} [offset=0] Pagination offset.
 * @returns {Promise<LocalizedPokemonSkillsResult>} Localized paginated ability list.
 */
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