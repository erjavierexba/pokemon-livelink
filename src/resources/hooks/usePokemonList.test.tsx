import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { usePokemonList } from "./usePokemonList";
import { getLocalizedPokemonList } from "../services/pokemonService";
import { getApiLanguage } from "../config/apiLanguage";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    i18n: {
      language: "es-ES",
    },
  }),
}));

vi.mock("../config/apiLanguage", () => ({
  getApiLanguage: vi.fn(),
}));

vi.mock("../services/pokemonService", () => ({
  getLocalizedPokemonList: vi.fn(),
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );
  };
}

describe("usePokemonList", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calls the service with mapped language, limit and offset", async () => {
    vi.mocked(getApiLanguage).mockReturnValue("es");
    vi.mocked(getLocalizedPokemonList).mockResolvedValue({
      count: 1,
      items: [
        {
          id: 1,
          name: "bulbasaur",
          displayName: "Bulbasaur",
          url: "https://pokeapi.co/api/v2/pokemon/1/",
          description: "Descripción",
          image: "bulbasaur.png",
          types: ["grass", "poison"],
        },
      ],
    });

    const { result } = renderHook(() => usePokemonList(20, 40), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getApiLanguage).toHaveBeenCalledWith("es-ES");
    expect(getLocalizedPokemonList).toHaveBeenCalledWith("es", 20, 40);
    expect(result.current.data).toEqual({
      count: 1,
      items: [
        {
          id: 1,
          name: "bulbasaur",
          displayName: "Bulbasaur",
          url: "https://pokeapi.co/api/v2/pokemon/1/",
          description: "Descripción",
          image: "bulbasaur.png",
          types: ["grass", "poison"],
        },
      ],
    });
  });

  it("returns error state when service fails", async () => {
    vi.mocked(getApiLanguage).mockReturnValue("en");
    vi.mocked(getLocalizedPokemonList).mockRejectedValue(new Error("boom"));

    const { result } = renderHook(() => usePokemonList(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.error?.message).toBe("boom");
  });

  it("uses the expected query key parts", async () => {
    vi.mocked(getApiLanguage).mockReturnValue("en");
    vi.mocked(getLocalizedPokemonList).mockResolvedValue({
      count: 0,
      items: [],
    });

    const { result } = renderHook(() => usePokemonList(10, 30), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getLocalizedPokemonList).toHaveBeenCalledWith("en", 10, 30);
  });
});