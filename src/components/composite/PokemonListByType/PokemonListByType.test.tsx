import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import PokemonListByType from "./PokemonListByType";

const mockUsePokemonListByType = vi.fn();

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) => {
      const translations: Record<string, string> = {
        "PokemonTypes.title": "Pokémon by type",
        "PokemonTypes.subtitle": "Choose a type to see matching Pokémon",
        "PokemonTypes.initialState": "Select a type first",
        "PokemonTypes.loading": "Loading...",
        "PokemonTypes.empty": "No Pokémon found",
        "PokemonTypes.unknownError": "Unknown error",
        "PokemonTypes.type.normal": "Normal",
        "PokemonTypes.type.fire": "Fire",
        "PokemonTypes.type.water": "Water",
        "PokemonTypes.type.electric": "Electric",
        "PokemonTypes.type.grass": "Grass",
        "PokemonTypes.type.ice": "Ice",
        "PokemonTypes.type.fighting": "Fighting",
        "PokemonTypes.type.poison": "Poison",
        "PokemonTypes.type.ground": "Ground",
        "PokemonTypes.type.flying": "Flying",
        "PokemonTypes.type.psychic": "Psychic",
        "PokemonTypes.type.bug": "Bug",
        "PokemonTypes.type.rock": "Rock",
        "PokemonTypes.type.ghost": "Ghost",
        "PokemonTypes.type.dragon": "Dragon",
        "PokemonTypes.type.dark": "Dark",
        "PokemonTypes.type.steel": "Steel",
        "PokemonTypes.type.fairy": "Fairy",
      };

      if (key === "PokemonTypes.resultCount") {
        return `${options?.count} Pokémon of type ${options?.type}`;
      }

      if (key === "PokemonTypes.error") {
        return `Error: ${options?.message}`;
      }

      return translations[key] ?? String(options?.defaultValue ?? key);
    },
  }),
}));

vi.mock("../../../resources/hooks/usePokemonListByType", () => ({
  usePokemonListByType: (type: string) => mockUsePokemonListByType(type),
}));

vi.mock("../../unit/TextComponents/AppText", () => ({
  default: ({
    children,
    className,
  }: {
    children: React.ReactNode;
    className?: string;
  }) => <p className={className}>{children}</p>,
}));

vi.mock("../../unit/TextComponents/AppTittle", () => ({
  default: ({ children }: { children: React.ReactNode }) => <h2>{children}</h2>,
}));

vi.mock("../../unit/PokemonCard/PokemonCard", () => ({
  default: ({
    id,
    displayName,
  }: {
    id: number;
    displayName: string;
    image: string;
    types: string[];
  }) => <div>{`${id} - ${displayName}`}</div>,
}));

describe("PokemonListByType", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUsePokemonListByType.mockImplementation((type: string) => ({
      data: type ? [] : undefined,
      isLoading: false,
      isError: false,
      error: null,
    }));
  });

  it("renders title, subtitle and initial state", () => {
    render(<PokemonListByType />);

    expect(screen.getByText("Pokémon by type")).toBeInTheDocument();
    expect(
      screen.getByText("Choose a type to see matching Pokémon"),
    ).toBeInTheDocument();
    expect(screen.getByText("Select a type first")).toBeInTheDocument();
  });

  it("renders all pokemon type buttons", () => {
    render(<PokemonListByType />);

    expect(screen.getByRole("button", { name: "Normal" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Fire" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Water" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Fairy" })).toBeInTheDocument();
  });

  it("selects a type and calls the hook with that type", () => {
    render(<PokemonListByType />);

    fireEvent.click(screen.getByRole("button", { name: "Fire" }));

    expect(mockUsePokemonListByType).toHaveBeenLastCalledWith("fire");
  });

  it("toggles the selected type off when clicking the same button again", () => {
    render(<PokemonListByType />);

    const fireButton = screen.getByRole("button", { name: "Fire" });

    fireEvent.click(fireButton);
    expect(mockUsePokemonListByType).toHaveBeenLastCalledWith("fire");

    fireEvent.click(fireButton);
    expect(mockUsePokemonListByType).toHaveBeenLastCalledWith("");
    expect(screen.getByText("Select a type first")).toBeInTheDocument();
  });

  it("shows loading state when a type is selected and data is loading", () => {
    mockUsePokemonListByType.mockImplementation((type: string) => ({
      data: undefined,
      isLoading: type === "fire",
      isError: false,
      error: null,
    }));

    render(<PokemonListByType />);

    fireEvent.click(screen.getByRole("button", { name: "Fire" }));

    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("shows error state when hook returns an error", () => {
    mockUsePokemonListByType.mockImplementation((type: string) => ({
      data: undefined,
      isLoading: false,
      isError: type === "fire",
      error: type === "fire" ? new Error("Boom") : null,
    }));

    render(<PokemonListByType />);

    fireEvent.click(screen.getByRole("button", { name: "Fire" }));

    expect(screen.getByText("Error: Boom")).toBeInTheDocument();
  });

  it("shows unknown error message when error is not an Error instance", () => {
    mockUsePokemonListByType.mockImplementation((type: string) => ({
      data: undefined,
      isLoading: false,
      isError: type === "fire",
      error: type === "fire" ? "unexpected" : null,
    }));

    render(<PokemonListByType />);

    fireEvent.click(screen.getByRole("button", { name: "Fire" }));

    expect(screen.getByText("Error: Unknown error")).toBeInTheDocument();
  });

  it("shows empty state when selected type has no pokemon", () => {
    mockUsePokemonListByType.mockImplementation((type: string) => ({
      data: type === "fire" ? [] : undefined,
      isLoading: false,
      isError: false,
      error: null,
    }));

    render(<PokemonListByType />);

    fireEvent.click(screen.getByRole("button", { name: "Fire" }));

    expect(screen.getByText("No Pokémon found")).toBeInTheDocument();
  });

  it("shows result count and pokemon cards when data is available", () => {
    mockUsePokemonListByType.mockImplementation((type: string) => ({
      data:
        type === "fire"
          ? [
              {
                id: 4,
                displayName: "Charmander",
                image: "charmander.png",
                types: ["fire"],
              },
              {
                id: 5,
                displayName: "Charmeleon",
                image: "charmeleon.png",
                types: ["fire"],
              },
            ]
          : undefined,
      isLoading: false,
      isError: false,
      error: null,
    }));

    render(<PokemonListByType />);

    fireEvent.click(screen.getByRole("button", { name: "Fire" }));

    expect(screen.getByText("2 Pokémon of type Fire")).toBeInTheDocument();
    expect(screen.getByText("4 - Charmander")).toBeInTheDocument();
    expect(screen.getByText("5 - Charmeleon")).toBeInTheDocument();
  });

  it("marks selected button with aria-pressed=true", () => {
    render(<PokemonListByType />);

    const fireButton = screen.getByRole("button", { name: "Fire" });
    const waterButton = screen.getByRole("button", { name: "Water" });

    fireEvent.click(fireButton);

    expect(fireButton).toHaveAttribute("aria-pressed", "true");
    expect(waterButton).toHaveAttribute("aria-pressed", "false");
  });
});