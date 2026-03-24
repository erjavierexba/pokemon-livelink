import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  getPokemonList,
  getLocalizedPokemonList,
  getLocalizedPokemonDetail,
  getLocalizedPokemonListByType,
  getLocalizedPokemonSkills,
} from "./pokemonService";

const mockFetchJson = vi.fn();
const mockBuildLocalizedPokemonListItem = vi.fn();
const mockGetPokemonDetail = vi.fn();
const mockGetPokemonSpeciesByUrl = vi.fn();
const mockGetPokemonAbilities = vi.fn();
const mockGetLocalizedName = vi.fn();
const mockGetFlavorText = vi.fn();
const mockGetPokemonImage = vi.fn();
const mockGetPokemonCry = vi.fn();
const mockGetPokemonTypes = vi.fn();
const mockGetPokemonStats = vi.fn();
const mockBuildLocalizedAbilityItem = vi.fn();

vi.mock("../config/apiUrl", () => ({
  BASE_URL: "https://pokeapi.test/api/v2",
}));

vi.mock("../helpers/pokemonHelpers", () => ({
  fetchJson: (url: string) => mockFetchJson(url),
  buildLocalizedPokemonListItem: (pokemon: unknown, language: string) =>
    mockBuildLocalizedPokemonListItem(pokemon, language),
  getPokemonDetail: (id: number | string) => mockGetPokemonDetail(id),
  getPokemonSpeciesByUrl: (url: string) => mockGetPokemonSpeciesByUrl(url),
  getPokemonAbilities: (detail: unknown, language: string) =>
    mockGetPokemonAbilities(detail, language),
  getLocalizedName: (names: unknown, language: string, fallback: string) =>
    mockGetLocalizedName(names, language, fallback),
  getFlavorText: (entries: unknown, language: string) =>
    mockGetFlavorText(entries, language),
  getPokemonImage: (detail: unknown) => mockGetPokemonImage(detail),
  getPokemonCry: (detail: unknown) => mockGetPokemonCry(detail),
  getPokemonTypes: (detail: unknown) => mockGetPokemonTypes(detail),
  getPokemonStats: (
    detail: unknown,
    t: (key: string, fallback: string) => string
  ) => mockGetPokemonStats(detail, t),
  buildLocalizedAbilityItem: (ability: unknown, language: string) =>
    mockBuildLocalizedAbilityItem(ability, language),
}));

describe("pokemonService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getPokemonList", () => {
    it("fetches the pokemon list with default pagination", async () => {
      const mockResponse = {
        count: 2,
        next: null,
        previous: null,
        results: [],
      };

      mockFetchJson.mockResolvedValue(mockResponse);

      await expect(getPokemonList()).resolves.toEqual(mockResponse);

      expect(mockFetchJson).toHaveBeenCalledTimes(1);
      expect(mockFetchJson).toHaveBeenCalledWith(
        "https://pokeapi.test/api/v2/pokemon?limit=20&offset=0"
      );
    });

    it("fetches the pokemon list with custom pagination", async () => {
      const mockResponse = {
        count: 2,
        next: null,
        previous: null,
        results: [],
      };

      mockFetchJson.mockResolvedValue(mockResponse);

      await expect(getPokemonList(50, 100)).resolves.toEqual(mockResponse);

      expect(mockFetchJson).toHaveBeenCalledWith(
        "https://pokeapi.test/api/v2/pokemon?limit=50&offset=100"
      );
    });
  });

  describe("getLocalizedPokemonList", () => {
    it("builds a localized pokemon list from the raw list", async () => {
      mockFetchJson.mockResolvedValue({
        count: 2,
        next: null,
        previous: null,
        results: [
          { name: "bulbasaur", url: "https://pokeapi.co/api/v2/pokemon/1/" },
          { name: "ivysaur", url: "https://pokeapi.co/api/v2/pokemon/2/" },
        ],
      });

      mockBuildLocalizedPokemonListItem
        .mockResolvedValueOnce({
          id: 1,
          name: "bulbasaur",
          displayName: "Bulbasaur",
          url: "https://pokeapi.co/api/v2/pokemon/1/",
          description: "Seed Pokémon",
          image: "1.png",
          types: ["grass", "poison"],
        })
        .mockResolvedValueOnce({
          id: 2,
          name: "ivysaur",
          displayName: "Ivysaur",
          url: "https://pokeapi.co/api/v2/pokemon/2/",
          description: "Seed Pokémon 2",
          image: "2.png",
          types: ["grass", "poison"],
        });

      const result = await getLocalizedPokemonList("en", 20, 0);

      expect(result).toEqual({
        count: 2,
        items: [
          {
            id: 1,
            name: "bulbasaur",
            displayName: "Bulbasaur",
            url: "https://pokeapi.co/api/v2/pokemon/1/",
            description: "Seed Pokémon",
            image: "1.png",
            types: ["grass", "poison"],
          },
          {
            id: 2,
            name: "ivysaur",
            displayName: "Ivysaur",
            url: "https://pokeapi.co/api/v2/pokemon/2/",
            description: "Seed Pokémon 2",
            image: "2.png",
            types: ["grass", "poison"],
          },
        ],
      });

      expect(mockBuildLocalizedPokemonListItem).toHaveBeenCalledTimes(2);
      expect(mockBuildLocalizedPokemonListItem).toHaveBeenNthCalledWith(
        1,
        { name: "bulbasaur", url: "https://pokeapi.co/api/v2/pokemon/1/" },
        "en"
      );
      expect(mockBuildLocalizedPokemonListItem).toHaveBeenNthCalledWith(
        2,
        { name: "ivysaur", url: "https://pokeapi.co/api/v2/pokemon/2/" },
        "en"
      );
    });

    it("returns an empty localized list when the api list is empty", async () => {
      mockFetchJson.mockResolvedValue({
        count: 0,
        next: null,
        previous: null,
        results: [],
      });

      const result = await getLocalizedPokemonList("en");

      expect(result).toEqual({
        count: 0,
        items: [],
      });

      expect(mockBuildLocalizedPokemonListItem).not.toHaveBeenCalled();
    });
  });

  describe("getLocalizedPokemonDetail", () => {
    it("builds a localized pokemon detail", async () => {
      const detail = {
        id: 25,
        name: "pikachu",
        species: {
          name: "pikachu",
          url: "https://pokeapi.co/api/v2/pokemon-species/25/",
        },
      };

      const species = {
        names: [{ name: "Pikachu", language: { name: "en" } }],
        flavor_text_entries: [
          { flavor_text: "Electric mouse", language: { name: "en" } },
        ],
      };

      const abilities = [
        { name: "Static", description: "May paralyze on contact." },
      ];

      const stats = [
        { name: "PokemonStats.hp", value: 35 },
        { name: "PokemonStats.attack", value: 55 },
      ];

      mockGetPokemonDetail.mockResolvedValue(detail);
      mockGetPokemonSpeciesByUrl.mockResolvedValue(species);
      mockGetPokemonAbilities.mockResolvedValue(abilities);
      mockGetLocalizedName.mockReturnValue("Pikachu");
      mockGetFlavorText.mockReturnValue("Electric mouse");
      mockGetPokemonImage.mockReturnValue("pikachu.png");
      mockGetPokemonCry.mockReturnValue("pikachu.mp3");
      mockGetPokemonTypes.mockReturnValue(["electric"]);
      mockGetPokemonStats.mockReturnValue(stats);

      const result = await getLocalizedPokemonDetail("en", 25);

      expect(result).toEqual({
        id: 25,
        name: "pikachu",
        displayName: "Pikachu",
        description: "Electric mouse",
        image: "pikachu.png",
        cry: "pikachu.mp3",
        types: ["electric"],
        abilities,
        stats,
      });

      expect(mockGetPokemonDetail).toHaveBeenCalledWith(25);
      expect(mockGetPokemonSpeciesByUrl).toHaveBeenCalledWith(
        "https://pokeapi.co/api/v2/pokemon-species/25/"
      );
      expect(mockGetPokemonAbilities).toHaveBeenCalledWith(detail, "en");
      expect(mockGetLocalizedName).toHaveBeenCalledWith(
        species.names,
        "en",
        "pikachu"
      );
      expect(mockGetFlavorText).toHaveBeenCalledWith(
        species.flavor_text_entries,
        "en"
      );
      expect(mockGetPokemonImage).toHaveBeenCalledWith(detail);
      expect(mockGetPokemonCry).toHaveBeenCalledWith(detail);
      expect(mockGetPokemonTypes).toHaveBeenCalledWith(detail);
      expect(mockGetPokemonStats).toHaveBeenCalledTimes(1);
    });

    it("passes a translator function to getPokemonStats that returns the key", async () => {
      const detail = {
        id: 1,
        name: "bulbasaur",
        species: {
          name: "bulbasaur",
          url: "https://pokeapi.co/api/v2/pokemon-species/1/",
        },
      };

      const species = {
        names: [],
        flavor_text_entries: [],
      };

      mockGetPokemonDetail.mockResolvedValue(detail);
      mockGetPokemonSpeciesByUrl.mockResolvedValue(species);
      mockGetPokemonAbilities.mockResolvedValue([]);
      mockGetLocalizedName.mockReturnValue("Bulbasaur");
      mockGetFlavorText.mockReturnValue("desc");
      mockGetPokemonImage.mockReturnValue("img.png");
      mockGetPokemonCry.mockReturnValue("cry.mp3");
      mockGetPokemonTypes.mockReturnValue(["grass"]);
      mockGetPokemonStats.mockImplementation(
        (_detail, t: (key: string, fallback: string) => string) => {
          return [
            {
              name: t("PokemonStats.hp", "hp"),
              value: 45,
            },
          ];
        }
      );

      const result = await getLocalizedPokemonDetail("en", 1);

      expect(result.stats).toEqual([
        {
          name: "PokemonStats.hp",
          value: 45,
        },
      ]);
    });
  });

  describe("getLocalizedPokemonListByType", () => {
    it("returns empty array when type is empty after normalization", async () => {
      const result = await getLocalizedPokemonListByType("en", "   ");

      expect(result).toEqual([]);
      expect(mockFetchJson).not.toHaveBeenCalled();
      expect(mockBuildLocalizedPokemonListItem).not.toHaveBeenCalled();
    });

    it("normalizes the type and fetches pokemon by type", async () => {
      mockFetchJson.mockResolvedValue({
        pokemon: [
          {
            pokemon: {
              name: "charmander",
              url: "https://pokeapi.co/api/v2/pokemon/4/",
            },
          },
          {
            pokemon: {
              name: "vulpix",
              url: "https://pokeapi.co/api/v2/pokemon/37/",
            },
          },
        ],
      });

      mockBuildLocalizedPokemonListItem
        .mockResolvedValueOnce({
          id: 4,
          name: "charmander",
          displayName: "Charmander",
          url: "https://pokeapi.co/api/v2/pokemon/4/",
          description: "Lizard Pokémon",
          image: "4.png",
          types: ["fire"],
        })
        .mockResolvedValueOnce({
          id: 37,
          name: "vulpix",
          displayName: "Vulpix",
          url: "https://pokeapi.co/api/v2/pokemon/37/",
          description: "Fox Pokémon",
          image: "37.png",
          types: ["fire"],
        });

      const result = await getLocalizedPokemonListByType("en", "  FIRE ");

      expect(mockFetchJson).toHaveBeenCalledWith(
        "https://pokeapi.test/api/v2/type/fire"
      );

      expect(result).toEqual([
        {
          id: 4,
          name: "charmander",
          displayName: "Charmander",
          url: "https://pokeapi.co/api/v2/pokemon/4/",
          description: "Lizard Pokémon",
          image: "4.png",
          types: ["fire"],
        },
        {
          id: 37,
          name: "vulpix",
          displayName: "Vulpix",
          url: "https://pokeapi.co/api/v2/pokemon/37/",
          description: "Fox Pokémon",
          image: "37.png",
          types: ["fire"],
        },
      ]);

      expect(mockBuildLocalizedPokemonListItem).toHaveBeenNthCalledWith(
        1,
        {
          name: "charmander",
          url: "https://pokeapi.co/api/v2/pokemon/4/",
        },
        "en"
      );
      expect(mockBuildLocalizedPokemonListItem).toHaveBeenNthCalledWith(
        2,
        {
          name: "vulpix",
          url: "https://pokeapi.co/api/v2/pokemon/37/",
        },
        "en"
      );
    });

    it("returns an empty array when the type has no pokemon", async () => {
      mockFetchJson.mockResolvedValue({
        pokemon: [],
      });

      const result = await getLocalizedPokemonListByType("en", "ghost");

      expect(result).toEqual([]);
      expect(mockBuildLocalizedPokemonListItem).not.toHaveBeenCalled();
    });
  });

  describe("getLocalizedPokemonSkills", () => {
    it("fetches and builds localized pokemon skills", async () => {
      mockFetchJson.mockResolvedValue({
        count: 2,
        results: [
          {
            name: "overgrow",
            url: "https://pokeapi.co/api/v2/ability/65/",
          },
          {
            name: "blaze",
            url: "https://pokeapi.co/api/v2/ability/66/",
          },
        ],
      });

      mockBuildLocalizedAbilityItem
        .mockResolvedValueOnce({
          id: 65,
          name: "overgrow",
          displayName: "Overgrow",
          description: "Boosts grass moves.",
        })
        .mockResolvedValueOnce({
          id: 66,
          name: "blaze",
          displayName: "Blaze",
          description: "Boosts fire moves.",
        });

      const result = await getLocalizedPokemonSkills("en", 20, 0);

      expect(mockFetchJson).toHaveBeenCalledWith(
        "https://pokeapi.test/api/v2/ability?limit=20&offset=0"
      );

      expect(result).toEqual({
        count: 2,
        items: [
          {
            id: 65,
            name: "overgrow",
            displayName: "Overgrow",
            description: "Boosts grass moves.",
          },
          {
            id: 66,
            name: "blaze",
            displayName: "Blaze",
            description: "Boosts fire moves.",
          },
        ],
      });

      expect(mockBuildLocalizedAbilityItem).toHaveBeenNthCalledWith(
        1,
        {
          name: "overgrow",
          url: "https://pokeapi.co/api/v2/ability/65/",
        },
        "en"
      );
      expect(mockBuildLocalizedAbilityItem).toHaveBeenNthCalledWith(
        2,
        {
          name: "blaze",
          url: "https://pokeapi.co/api/v2/ability/66/",
        },
        "en"
      );
    });

    it("returns an empty skills list when the api response has no results", async () => {
      mockFetchJson.mockResolvedValue({
        count: 0,
        results: [],
      });

      const result = await getLocalizedPokemonSkills("en");

      expect(result).toEqual({
        count: 0,
        items: [],
      });

      expect(mockBuildLocalizedAbilityItem).not.toHaveBeenCalled();
    });
  });
});