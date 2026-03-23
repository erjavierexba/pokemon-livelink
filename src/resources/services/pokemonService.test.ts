import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getLocalizedPokemonDetail,
  getLocalizedPokemonList,
  getLocalizedPokemonListByType,
  getLocalizedPokemonSkills,
  getPokemonList,
} from "./pokemonService";

function createJsonResponse(
  data: unknown,
  ok = true,
  status = 200,
  statusText = "OK",
) {
  return {
    ok,
    status,
    statusText,
    json: vi.fn().mockResolvedValue(data),
  } as unknown as Response;
}

describe("pokemonService", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("getPokemonList", () => {
    it("returns the pokemon list response", async () => {
      const mockListResponse = {
        count: 1302,
        next: "https://pokeapi.co/api/v2/pokemon?offset=20&limit=20",
        previous: null,
        results: [
          {
            name: "bulbasaur",
            url: "https://pokeapi.co/api/v2/pokemon/1/",
          },
          {
            name: "ivysaur",
            url: "https://pokeapi.co/api/v2/pokemon/2/",
          },
        ],
      };

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(createJsonResponse(mockListResponse)),
      );

      const result = await getPokemonList();

      expect(result).toEqual(mockListResponse);
      expect(fetch).toHaveBeenCalledWith(
        "https://pokeapi.co/api/v2/pokemon?limit=20&offset=0",
      );
    });

    it("uses custom limit and offset", async () => {
      const mockListResponse = {
        count: 1302,
        next: null,
        previous: null,
        results: [],
      };

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(createJsonResponse(mockListResponse)),
      );

      await getPokemonList(10, 30);

      expect(fetch).toHaveBeenCalledWith(
        "https://pokeapi.co/api/v2/pokemon?limit=10&offset=30",
      );
    });

    it("throws when the request fails", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(
          createJsonResponse({}, false, 500, "Internal Server Error"),
        ),
      );

      await expect(getPokemonList()).rejects.toThrow(
        "Request failed: 500 Internal Server Error",
      );
    });
  });

  describe("getLocalizedPokemonList", () => {
    it("returns a localized pokemon list", async () => {
      const mockListResponse = {
        count: 1302,
        next: null,
        previous: null,
        results: [
          {
            name: "bulbasaur",
            url: "https://pokeapi.co/api/v2/pokemon/1/",
          },
        ],
      };

      const mockSpeciesResponse = {
        id: 1,
        names: [
          {
            name: "Bulbasaur",
            language: {
              name: "en",
              url: "https://pokeapi.co/api/v2/language/9/",
            },
          },
          {
            name: "Bulbasaur ES",
            language: {
              name: "es",
              url: "https://pokeapi.co/api/v2/language/7/",
            },
          },
        ],
        flavor_text_entries: [
          {
            flavor_text: "English description",
            language: {
              name: "en",
            },
          },
          {
            flavor_text: "Descripción\fcon\nsaltos",
            language: {
              name: "es",
            },
          },
        ],
      };

      const mockDetailResponse = {
        id: 1,
        name: "bulbasaur",
        sprites: {
          other: {
            "official-artwork": {
              front_default:
                "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png",
            },
          },
          front_default:
            "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png",
        },
        cries: {
          latest: "https://example.com/bulbasaur.ogg",
          legacy: "https://example.com/bulbasaur-old.ogg",
        },
        abilities: [
          {
            ability: {
              name: "overgrow",
              url: "https://pokeapi.co/api/v2/ability/65/",
            },
          },
        ],
        stats: [
          {
            base_stat: 45,
            stat: {
              name: "hp",
              url: "https://pokeapi.co/api/v2/stat/1/",
            },
          },
        ],
        types: [
          {
            slot: 2,
            type: {
              name: "poison",
              url: "https://pokeapi.co/api/v2/type/4/",
            },
          },
          {
            slot: 1,
            type: {
              name: "grass",
              url: "https://pokeapi.co/api/v2/type/12/",
            },
          },
        ],
      };

      vi.stubGlobal(
        "fetch",
        vi.fn()
          .mockResolvedValueOnce(createJsonResponse(mockListResponse))
          .mockResolvedValueOnce(createJsonResponse(mockSpeciesResponse))
          .mockResolvedValueOnce(createJsonResponse(mockDetailResponse)),
      );

      const result = await getLocalizedPokemonList("es", 20, 0);

      expect(result).toEqual({
        count: 1302,
        items: [
          {
            id: 1,
            name: "bulbasaur",
            displayName: "Bulbasaur ES",
            url: "https://pokeapi.co/api/v2/pokemon/1/",
            description: "Descripción con saltos",
            image:
              "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png",
            types: ["grass", "poison"],
          },
        ],
      });

      expect(fetch).toHaveBeenNthCalledWith(
        1,
        "https://pokeapi.co/api/v2/pokemon?limit=20&offset=0",
      );
      expect(fetch).toHaveBeenNthCalledWith(
        2,
        "https://pokeapi.co/api/v2/pokemon-species/1",
      );
      expect(fetch).toHaveBeenNthCalledWith(
        3,
        "https://pokeapi.co/api/v2/pokemon/1",
      );
    });

    it("falls back to english when the requested language is not available", async () => {
      const mockListResponse = {
        count: 1302,
        next: null,
        previous: null,
        results: [
          {
            name: "charmander",
            url: "https://pokeapi.co/api/v2/pokemon/4/",
          },
        ],
      };

      const mockSpeciesResponse = {
        id: 4,
        names: [
          {
            name: "Charmander",
            language: {
              name: "en",
              url: "https://pokeapi.co/api/v2/language/9/",
            },
          },
        ],
        flavor_text_entries: [
          {
            flavor_text: "Obviously prefers hot places.",
            language: {
              name: "en",
            },
          },
        ],
      };

      const mockDetailResponse = {
        id: 4,
        name: "charmander",
        sprites: {
          other: {
            "official-artwork": {
              front_default:
                "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/4.png",
            },
          },
          front_default:
            "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/4.png",
        },
        cries: {},
        abilities: [],
        stats: [],
        types: [
          {
            slot: 1,
            type: {
              name: "fire",
              url: "https://pokeapi.co/api/v2/type/10/",
            },
          },
        ],
      };

      vi.stubGlobal(
        "fetch",
        vi.fn()
          .mockResolvedValueOnce(createJsonResponse(mockListResponse))
          .mockResolvedValueOnce(createJsonResponse(mockSpeciesResponse))
          .mockResolvedValueOnce(createJsonResponse(mockDetailResponse)),
      );

      const result = await getLocalizedPokemonList("fr");

      expect(result.items[0].displayName).toBe("Charmander");
      expect(result.items[0].description).toBe("Obviously prefers hot places.");
    });

    it("falls back to the default sprite when official artwork is missing", async () => {
      const mockListResponse = {
        count: 1302,
        next: null,
        previous: null,
        results: [
          {
            name: "pikachu",
            url: "https://pokeapi.co/api/v2/pokemon/25/",
          },
        ],
      };

      const mockSpeciesResponse = {
        id: 25,
        names: [
          {
            name: "Pikachu",
            language: {
              name: "en",
              url: "https://pokeapi.co/api/v2/language/9/",
            },
          },
        ],
        flavor_text_entries: [
          {
            flavor_text:
              "When several of these POKéMON gather, their electricity could build and cause lightning storms.",
            language: {
              name: "en",
            },
          },
        ],
      };

      const mockDetailResponse = {
        id: 25,
        name: "pikachu",
        sprites: {
          other: {
            "official-artwork": {
              front_default: null,
            },
          },
          front_default:
            "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png",
        },
        cries: {},
        abilities: [],
        stats: [],
        types: [
          {
            slot: 1,
            type: {
              name: "electric",
              url: "https://pokeapi.co/api/v2/type/13/",
            },
          },
        ],
      };

      vi.stubGlobal(
        "fetch",
        vi.fn()
          .mockResolvedValueOnce(createJsonResponse(mockListResponse))
          .mockResolvedValueOnce(createJsonResponse(mockSpeciesResponse))
          .mockResolvedValueOnce(createJsonResponse(mockDetailResponse)),
      );

      const result = await getLocalizedPokemonList("en");

      expect(result.items[0].image).toBe(
        "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png",
      );
    });

    it("throws when a pokemon url does not contain a valid id", async () => {
      const mockListResponse = {
        count: 1,
        next: null,
        previous: null,
        results: [
          {
            name: "missingno",
            url: "https://pokeapi.co/api/v2/not-pokemon/invalid/",
          },
        ],
      };

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValueOnce(createJsonResponse(mockListResponse)),
      );

      await expect(getLocalizedPokemonList("en")).rejects.toThrow(
        "Cannot extract pokemon id from url: https://pokeapi.co/api/v2/not-pokemon/invalid/",
      );
    });

    it("throws when species request fails", async () => {
      const mockListResponse = {
        count: 1,
        next: null,
        previous: null,
        results: [
          {
            name: "bulbasaur",
            url: "https://pokeapi.co/api/v2/pokemon/1/",
          },
        ],
      };

      vi.stubGlobal(
        "fetch",
        vi.fn()
          .mockResolvedValueOnce(createJsonResponse(mockListResponse))
          .mockResolvedValueOnce(
            createJsonResponse({}, false, 404, "Not Found"),
          )
          .mockResolvedValueOnce(
            createJsonResponse({
              id: 1,
              name: "bulbasaur",
              sprites: {
                other: {
                  "official-artwork": {
                    front_default: null,
                  },
                },
                front_default: null,
              },
              cries: {},
              abilities: [],
              stats: [],
              types: [],
            }),
          ),
      );

      await expect(getLocalizedPokemonList("en")).rejects.toThrow(
        "Request failed: 404 Not Found",
      );
    });
  });

  describe("getLocalizedPokemonDetail", () => {
    it("returns localized pokemon detail including cry, abilities and stats", async () => {
      const mockSpeciesResponse = {
        id: 1,
        names: [
          {
            name: "Bulbasaur",
            language: {
              name: "en",
              url: "https://pokeapi.co/api/v2/language/9/",
            },
          },
          {
            name: "Bulbasaur ES",
            language: {
              name: "es",
              url: "https://pokeapi.co/api/v2/language/7/",
            },
          },
        ],
        flavor_text_entries: [
          {
            flavor_text: "Descripción\fdel\npokemon",
            language: {
              name: "es",
            },
          },
        ],
      };

      const mockDetailResponse = {
        id: 1,
        name: "bulbasaur",
        sprites: {
          other: {
            "official-artwork": {
              front_default: "https://example.com/bulbasaur-art.png",
            },
          },
          front_default: "https://example.com/bulbasaur.png",
        },
        cries: {
          latest: "https://example.com/bulbasaur.ogg",
          legacy: "https://example.com/bulbasaur-old.ogg",
        },
        abilities: [
          {
            ability: {
              name: "overgrow",
              url: "https://pokeapi.co/api/v2/ability/65/",
            },
          },
          {
            ability: {
              name: "chlorophyll",
              url: "https://pokeapi.co/api/v2/ability/34/",
            },
          },
        ],
        stats: [
          {
            base_stat: 45,
            stat: {
              name: "hp",
              url: "https://pokeapi.co/api/v2/stat/1/",
            },
          },
          {
            base_stat: 49,
            stat: {
              name: "attack",
              url: "https://pokeapi.co/api/v2/stat/2/",
            },
          },
        ],
        types: [
          {
            slot: 2,
            type: {
              name: "poison",
              url: "https://pokeapi.co/api/v2/type/4/",
            },
          },
          {
            slot: 1,
            type: {
              name: "grass",
              url: "https://pokeapi.co/api/v2/type/12/",
            },
          },
        ],
      };

      vi.stubGlobal(
        "fetch",
        vi.fn()
          .mockResolvedValueOnce(createJsonResponse(mockSpeciesResponse))
          .mockResolvedValueOnce(createJsonResponse(mockDetailResponse)),
      );

      const result = await getLocalizedPokemonDetail("es", 1);

      expect(result).toEqual({
        id: 1,
        name: "bulbasaur",
        displayName: "Bulbasaur ES",
        description: "Descripción del pokemon",
        image: "https://example.com/bulbasaur-art.png",
        cry: "https://example.com/bulbasaur.ogg",
        types: ["grass", "poison"],
        abilities: ["overgrow", "chlorophyll"],
        stats: [
          {
            name: "hp",
            value: 45,
          },
          {
            name: "attack",
            value: 49,
          },
        ],
      });

      expect(fetch).toHaveBeenNthCalledWith(
        1,
        "https://pokeapi.co/api/v2/pokemon-species/1",
      );
      expect(fetch).toHaveBeenNthCalledWith(
        2,
        "https://pokeapi.co/api/v2/pokemon/1",
      );
    });

    it("falls back to legacy cry when latest cry is missing", async () => {
      const mockSpeciesResponse = {
        id: 25,
        names: [
          {
            name: "Pikachu",
            language: {
              name: "en",
              url: "https://pokeapi.co/api/v2/language/9/",
            },
          },
        ],
        flavor_text_entries: [],
      };

      const mockDetailResponse = {
        id: 25,
        name: "pikachu",
        sprites: {
          other: {
            "official-artwork": {
              front_default: null,
            },
          },
          front_default: "https://example.com/pikachu.png",
        },
        cries: {
          legacy: "https://example.com/pikachu-legacy.ogg",
        },
        abilities: [],
        stats: [],
        types: [],
      };

      vi.stubGlobal(
        "fetch",
        vi.fn()
          .mockResolvedValueOnce(createJsonResponse(mockSpeciesResponse))
          .mockResolvedValueOnce(createJsonResponse(mockDetailResponse)),
      );

      const result = await getLocalizedPokemonDetail("en", 25);

      expect(result.cry).toBe("https://example.com/pikachu-legacy.ogg");
    });
  });

  describe("getLocalizedPokemonListByType", () => {
    it("returns localized pokemon list filtered by type", async () => {
      const mockTypeResponse = {
        pokemon: [
          {
            pokemon: {
              name: "bulbasaur",
              url: "https://pokeapi.co/api/v2/pokemon/1/",
            },
          },
        ],
      };

      const mockSpeciesResponse = {
        id: 1,
        names: [
          {
            name: "Bulbasaur",
            language: {
              name: "en",
              url: "https://pokeapi.co/api/v2/language/9/",
            },
          },
        ],
        flavor_text_entries: [
          {
            flavor_text: "Seed pokemon",
            language: {
              name: "en",
            },
          },
        ],
      };

      const mockDetailResponse = {
        id: 1,
        name: "bulbasaur",
        sprites: {
          other: {
            "official-artwork": {
              front_default: "https://example.com/bulbasaur.png",
            },
          },
          front_default: null,
        },
        cries: {},
        abilities: [],
        stats: [],
        types: [
          {
            slot: 1,
            type: {
              name: "grass",
              url: "https://pokeapi.co/api/v2/type/12/",
            },
          },
          {
            slot: 2,
            type: {
              name: "poison",
              url: "https://pokeapi.co/api/v2/type/4/",
            },
          },
        ],
      };

      vi.stubGlobal(
        "fetch",
        vi.fn()
          .mockResolvedValueOnce(createJsonResponse(mockTypeResponse))
          .mockResolvedValueOnce(createJsonResponse(mockSpeciesResponse))
          .mockResolvedValueOnce(createJsonResponse(mockDetailResponse)),
      );

      const result = await getLocalizedPokemonListByType("en", "grass");

      expect(result).toEqual([
        {
          id: 1,
          name: "bulbasaur",
          displayName: "Bulbasaur",
          url: "https://pokeapi.co/api/v2/pokemon/1/",
          description: "Seed pokemon",
          image: "https://example.com/bulbasaur.png",
          types: ["grass", "poison"],
        },
      ]);

      expect(fetch).toHaveBeenNthCalledWith(
        1,
        "https://pokeapi.co/api/v2/type/grass",
      );
    });
  });

  describe("getLocalizedPokemonSkills", () => {
    it("returns localized skills list", async () => {
      const mockAbilityListResponse = {
        count: 367,
        results: [
          {
            name: "stench",
            url: "https://pokeapi.co/api/v2/ability/1/",
          },
        ],
      };

      const mockAbilityDetailResponse = {
        id: 1,
        name: "stench",
        names: [
          {
            name: "Hedor",
            language: {
              name: "es",
              url: "https://pokeapi.co/api/v2/language/7/",
            },
          },
          {
            name: "Stench",
            language: {
              name: "en",
              url: "https://pokeapi.co/api/v2/language/9/",
            },
          },
        ],
        effect_entries: [
          {
            short_effect: "Puede hacer retroceder al objetivo.",
            language: {
              name: "es",
            },
          },
          {
            short_effect: "May cause the target to flinch.",
            language: {
              name: "en",
            },
          },
        ],
      };

      vi.stubGlobal(
        "fetch",
        vi.fn()
          .mockResolvedValueOnce(createJsonResponse(mockAbilityListResponse))
          .mockResolvedValueOnce(createJsonResponse(mockAbilityDetailResponse)),
      );

      const result = await getLocalizedPokemonSkills("es", 20, 0);

      expect(result).toEqual({
        count: 367,
        items: [
          {
            id: 1,
            name: "stench",
            displayName: "Hedor",
            description: "Puede hacer retroceder al objetivo.",
          },
        ],
      });

      expect(fetch).toHaveBeenNthCalledWith(
        1,
        "https://pokeapi.co/api/v2/ability?limit=20&offset=0",
      );
      expect(fetch).toHaveBeenNthCalledWith(
        2,
        "https://pokeapi.co/api/v2/ability/1",
      );
    });

    it("falls back to english skill name and description", async () => {
      const mockAbilityListResponse = {
        count: 367,
        results: [
          {
            name: "stench",
            url: "https://pokeapi.co/api/v2/ability/1/",
          },
        ],
      };

      const mockAbilityDetailResponse = {
        id: 1,
        name: "stench",
        names: [
          {
            name: "Stench",
            language: {
              name: "en",
              url: "https://pokeapi.co/api/v2/language/9/",
            },
          },
        ],
        effect_entries: [
          {
            short_effect: "May cause the target to flinch.",
            language: {
              name: "en",
            },
          },
        ],
      };

      vi.stubGlobal(
        "fetch",
        vi.fn()
          .mockResolvedValueOnce(createJsonResponse(mockAbilityListResponse))
          .mockResolvedValueOnce(createJsonResponse(mockAbilityDetailResponse)),
      );

      const result = await getLocalizedPokemonSkills("fr");

      expect(result).toEqual({
        count: 367,
        items: [
          {
            id: 1,
            name: "stench",
            displayName: "Stench",
            description: "May cause the target to flinch.",
          },
        ],
      });
    });

    it("throws when an ability url does not contain a valid id", async () => {
      const mockAbilityListResponse = {
        count: 1,
        results: [
          {
            name: "broken-ability",
            url: "https://pokeapi.co/api/v2/not-ability/1/",
          },
        ],
      };

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValueOnce(createJsonResponse(mockAbilityListResponse)),
      );

      await expect(getLocalizedPokemonSkills("en")).rejects.toThrow(
        "Cannot extract ability id from url: https://pokeapi.co/api/v2/not-ability/1/",
      );
    });
  });
});