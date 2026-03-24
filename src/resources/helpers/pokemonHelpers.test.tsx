import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  fetchJson,
  getLocalizedName,
  getLocalizedText,
  getPokemonSpeciesByUrl,
  extractPokemonIdFromUrl,
  getFlavorText,
  getPokemonImage,
  getPokemonCry,
  getPokemonTypes,
  getPokemonAbilities,
  getPokemonStats,
  getPokemonDetail,
  buildLocalizedPokemonListItem,
  extractAbilityIdFromUrl,
  normalizeApiText,
  getAbilityDescription,
  buildLocalizedAbilityItem,
} from "./pokemonHelpers";

vi.mock("../config/apiUrl", () => ({
  BASE_URL: "https://pokeapi.test/api/v2",
}));

describe("pokemonHelpers", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("fetchJson", () => {
    it("returns parsed json when response is ok", async () => {
      const mockJson = { hello: "world" };

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: true,
          json: vi.fn().mockResolvedValue(mockJson),
        })
      );

      await expect(fetchJson<typeof mockJson>("https://test.dev")).resolves.toEqual(
        mockJson
      );
    });

    it("throws an error when response is not ok", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: false,
          status: 500,
          statusText: "Internal Server Error",
        })
      );

      await expect(fetchJson("https://test.dev")).rejects.toThrow(
        "Request failed: 500 Internal Server Error"
      );
    });
  });

  describe("getLocalizedName", () => {
    it("returns the requested language when available", () => {
      const result = getLocalizedName(
        [
          { name: "Pikachu", language: { name: "en" } },
          { name: "Pikachu ES", language: { name: "es" } },
        ],
        "es",
        "fallback"
      );

      expect(result).toBe("Pikachu ES");
    });

    it("falls back to english when requested language does not exist", () => {
      const result = getLocalizedName(
        [{ name: "Pikachu", language: { name: "en" } }],
        "fr",
        "fallback"
      );

      expect(result).toBe("Pikachu");
    });

    it("falls back to provided fallback when no language matches", () => {
      const result = getLocalizedName([], "fr", "fallback");
      expect(result).toBe("fallback");
    });
  });

  describe("getLocalizedText", () => {
    it("returns extracted text for requested language", () => {
      const result = getLocalizedText(
        [
          { value: "hello", language: { name: "en" } },
          { value: "hola", language: { name: "es" } },
        ],
        "es",
        (entry) => entry.value,
        "fallback"
      );

      expect(result).toBe("hola");
    });

    it("falls back to english", () => {
      const result = getLocalizedText(
        [{ value: "hello", language: { name: "en" } }],
        "fr",
        (entry) => entry.value,
        "fallback"
      );

      expect(result).toBe("hello");
    });

    it("returns fallback when nothing matches", () => {
      const result = getLocalizedText(
        [],
        "fr",
        (entry: { value: string; language: { name: string } }) => entry.value,
        "fallback"
      );

      expect(result).toBe("fallback");
    });
  });

  describe("getPokemonSpeciesByUrl", () => {
    it("fetches species by url", async () => {
      const species = { id: 25, names: [], flavor_text_entries: [] };

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: true,
          json: vi.fn().mockResolvedValue(species),
        })
      );

      await expect(
        getPokemonSpeciesByUrl("https://pokeapi.test/species/25")
      ).resolves.toEqual(species);
    });
  });

  describe("extractPokemonIdFromUrl", () => {
    it("extracts the pokemon id from a valid url", () => {
      expect(
        extractPokemonIdFromUrl("https://pokeapi.co/api/v2/pokemon/25/")
      ).toBe(25);
    });

    it("supports urls without trailing slash", () => {
      expect(
        extractPokemonIdFromUrl("https://pokeapi.co/api/v2/pokemon/25")
      ).toBe(25);
    });

    it("throws when url is invalid", () => {
      expect(() =>
        extractPokemonIdFromUrl("https://pokeapi.co/api/v2/ability/25/")
      ).toThrow("Cannot extract pokemon id from url");
    });
  });

  describe("getFlavorText", () => {
    it("returns normalized text in requested language", () => {
      const result = getFlavorText(
        [
          {
            flavor_text: "Hola\fMundo\nBonito",
            language: { name: "es" },
          },
        ],
        "es"
      );

      expect(result).toBe("Hola Mundo Bonito");
    });

    it("falls back to english", () => {
      const result = getFlavorText(
        [
          {
            flavor_text: "Hello\fWorld\nNice",
            language: { name: "en" },
          },
        ],
        "fr"
      );

      expect(result).toBe("Hello World Nice");
    });

    it("returns empty string when no entries exist", () => {
      expect(getFlavorText([], "es")).toBe("");
    });
  });

  describe("getPokemonImage", () => {
    it("returns official artwork first", () => {
      const pokemon = {
        sprites: {
          other: {
            "official-artwork": {
              front_default: "official.png",
            },
          },
          front_default: "front.png",
        },
      } as any;

      expect(getPokemonImage(pokemon)).toBe("official.png");
    });

    it("falls back to front_default", () => {
      const pokemon = {
        sprites: {
          other: {
            "official-artwork": {
              front_default: null,
            },
          },
          front_default: "front.png",
        },
      } as any;

      expect(getPokemonImage(pokemon)).toBe("front.png");
    });

    it("returns empty string when no image exists", () => {
      const pokemon = {
        sprites: {
          other: {
            "official-artwork": {
              front_default: null,
            },
          },
          front_default: null,
        },
      } as any;

      expect(getPokemonImage(pokemon)).toBe("");
    });
  });

  describe("getPokemonCry", () => {
    it("returns latest cry first", () => {
      expect(
        getPokemonCry({
          cries: { latest: "latest.mp3", legacy: "legacy.mp3" },
        } as any)
      ).toBe("latest.mp3");
    });

    it("falls back to legacy cry", () => {
      expect(
        getPokemonCry({
          cries: { legacy: "legacy.mp3" },
        } as any)
      ).toBe("legacy.mp3");
    });

    it("returns empty string when no cry exists", () => {
      expect(getPokemonCry({} as any)).toBe("");
    });
  });

  describe("getPokemonTypes", () => {
    it("returns type names sorted by slot", () => {
      const pokemon = {
        types: [
          { slot: 2, type: { name: "flying", url: "" } },
          { slot: 1, type: { name: "fire", url: "" } },
        ],
      } as any;

      expect(getPokemonTypes(pokemon)).toEqual(["fire", "flying"]);
    });

    it("does not mutate the original array order", () => {
      const types = [
        { slot: 2, type: { name: "flying", url: "" } },
        { slot: 1, type: { name: "fire", url: "" } },
      ];

      getPokemonTypes({ types } as any);

      expect(types).toEqual([
        { slot: 2, type: { name: "flying", url: "" } },
        { slot: 1, type: { name: "fire", url: "" } },
      ]);
    });
  });

  describe("getPokemonAbilities", () => {
    it("fetches and maps localized abilities", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: true,
          json: vi.fn().mockResolvedValue({
            names: [
              { name: "Espesura", language: { name: "es" } },
              { name: "Overgrow", language: { name: "en" } },
            ],
            effect_entries: [
              {
                short_effect: "Potencia movimientos de tipo planta.",
                language: { name: "es" },
              },
            ],
            flavor_text_entries: [],
          }),
        })
      );

      const result = await getPokemonAbilities(
        {
          abilities: [
            {
              ability: {
                name: "overgrow",
                url: "https://pokeapi.co/api/v2/ability/65/",
              },
            },
          ],
        } as any,
        "es"
      );

      expect(result).toEqual([
        {
          name: "Espesura",
          description: "Potencia movimientos de tipo planta.",
        },
      ]);
    });
  });

  describe("getPokemonStats", () => {
    it("maps stats using the translator function", () => {
      const t = vi.fn((key: string, fallback: string) => `translated:${key}:${fallback}`);

      const result = getPokemonStats(
        {
          stats: [
            {
              base_stat: 45,
              stat: { name: "hp", url: "" },
            },
            {
              base_stat: 49,
              stat: { name: "attack", url: "" },
            },
          ],
        } as any,
        t
      );

      expect(result).toEqual([
        { name: "translated:PokemonStats.hp:hp", value: 45 },
        { name: "translated:PokemonStats.attack:attack", value: 49 },
      ]);
    });
  });

  describe("getPokemonDetail", () => {
    it("fetches pokemon detail by id", async () => {
      const detail = { id: 25, name: "pikachu" };

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: true,
          json: vi.fn().mockResolvedValue(detail),
        })
      );

      await expect(getPokemonDetail(25)).resolves.toEqual(detail);
    });
  });

  describe("buildLocalizedPokemonListItem", () => {
    it("builds a localized pokemon list item", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn()
          .mockResolvedValueOnce({
            ok: true,
            json: vi.fn().mockResolvedValue({
              id: 25,
              name: "pikachu",
              sprites: {
                other: {
                  "official-artwork": {
                    front_default: "pikachu-official.png",
                  },
                },
                front_default: "pikachu-front.png",
              },
              cries: {
                latest: "pikachu.mp3",
              },
              types: [
                { slot: 2, type: { name: "electric-2", url: "" } },
                { slot: 1, type: { name: "electric", url: "" } },
              ],
              abilities: [],
              stats: [],
              species: {
                name: "pikachu",
                url: "https://pokeapi.co/api/v2/pokemon-species/25/",
              },
            }),
          })
          .mockResolvedValueOnce({
            ok: true,
            json: vi.fn().mockResolvedValue({
              id: 25,
              names: [
                { name: "Pikachu ES", language: { name: "es" } },
                { name: "Pikachu", language: { name: "en" } },
              ],
              flavor_text_entries: [
                {
                  flavor_text: "Ratón\feléctrico\nadorable",
                  language: { name: "es" },
                },
              ],
            }),
          })
      );

      const result = await buildLocalizedPokemonListItem(
        {
          name: "pikachu",
          url: "https://pokeapi.co/api/v2/pokemon/25/",
        },
        "es"
      );

      expect(result).toEqual({
        id: 25,
        name: "pikachu",
        displayName: "Pikachu ES",
        url: "https://pokeapi.co/api/v2/pokemon/25/",
        description: "Ratón eléctrico adorable",
        image: "pikachu-official.png",
        types: ["electric", "electric-2"],
      });
    });
  });

  describe("extractAbilityIdFromUrl", () => {
    it("extracts the ability id from a valid url", () => {
      expect(
        extractAbilityIdFromUrl("https://pokeapi.co/api/v2/ability/65/")
      ).toBe(65);
    });

    it("supports urls without trailing slash", () => {
      expect(
        extractAbilityIdFromUrl("https://pokeapi.co/api/v2/ability/65")
      ).toBe(65);
    });

    it("throws when url is invalid", () => {
      expect(() =>
        extractAbilityIdFromUrl("https://pokeapi.co/api/v2/pokemon/65/")
      ).toThrow("Cannot extract ability id from url");
    });
  });

  describe("normalizeApiText", () => {
    it("replaces form feeds and line breaks with spaces and trims", () => {
      expect(normalizeApiText(" Hello\fWorld\nAgain ")).toBe("Hello World Again");
    });
  });

  describe("getAbilityDescription", () => {
    it("uses localized short_effect first", () => {
      const result = getAbilityDescription(
        {
          effect_entries: [
            {
              short_effect: "Texto\fprincipal\nES",
              language: { name: "es" },
            },
          ],
          flavor_text_entries: [
            {
              flavor_text: "Flavor ES",
              language: { name: "es" },
            },
          ],
        } as any,
        "es"
      );

      expect(result).toBe("Texto principal ES");
    });

    it("falls back to localized flavor text", () => {
      const result = getAbilityDescription(
        {
          effect_entries: [],
          flavor_text_entries: [
            {
              flavor_text: "Flavor\fES\ntext",
              language: { name: "es" },
            },
          ],
        } as any,
        "es"
      );

      expect(result).toBe("Flavor ES text");
    });

    it("falls back to english short_effect", () => {
      const result = getAbilityDescription(
        {
          effect_entries: [
            {
              short_effect: "English\feffect\ntext",
              language: { name: "en" },
            },
          ],
          flavor_text_entries: [],
        } as any,
        "es"
      );

      expect(result).toBe("English effect text");
    });

    it("falls back to english flavor text", () => {
      const result = getAbilityDescription(
        {
          effect_entries: [],
          flavor_text_entries: [
            {
              flavor_text: "English\fflavor\ntext",
              language: { name: "en" },
            },
          ],
        } as any,
        "es"
      );

      expect(result).toBe("English flavor text");
    });

    it("returns empty string when no description exists", () => {
      const result = getAbilityDescription(
        {
          effect_entries: [],
          flavor_text_entries: [],
        } as any,
        "es"
      );

      expect(result).toBe("");
    });
  });

  describe("buildLocalizedAbilityItem", () => {
    it("builds a localized ability item", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: true,
          json: vi.fn().mockResolvedValue({
            names: [
              { name: "Mar llamas", language: { name: "es" } },
              { name: "Blaze", language: { name: "en" } },
            ],
            effect_entries: [
              {
                short_effect: "Potencia\fataques\nde fuego.",
                language: { name: "es" },
              },
            ],
            flavor_text_entries: [],
          }),
        })
      );

      const result = await buildLocalizedAbilityItem(
        {
          name: "blaze",
          url: "https://pokeapi.co/api/v2/ability/66/",
        },
        "es"
      );

      expect(result).toEqual({
        id: 66,
        name: "blaze",
        displayName: "Mar llamas",
        description: "Potencia ataques de fuego.",
      });
    });
  });
});