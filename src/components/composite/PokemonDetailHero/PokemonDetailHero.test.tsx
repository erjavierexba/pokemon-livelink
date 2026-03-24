import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import PokemonDetailHero from "./PokemonDetailHero";

// mock del componente interno para no depender de su implementación
vi.mock("../../unit/PokemonCry/PokemonCry", () => ({
  default: ({ cry }: { cry: string }) => (
    <div data-testid="pokemon-cry">{cry}</div>
  ),
}));

describe("PokemonDetailHero", () => {
  const baseProps = {
    image: "pikachu.png",
    displayName: "Pikachu",
    pokemonId: 25,
    description: "Electric mouse Pokémon.",
    cry: "pikachu-cry.mp3",
  };

  it("renders image when image is provided", () => {
    render(<PokemonDetailHero {...baseProps} />);

    const img = screen.getByRole("img", { name: /pikachu/i });
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute("src", baseProps.image);
  });

  it("renders placeholder when image is not provided", () => {
    render(<PokemonDetailHero {...baseProps} image="" />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("#025")).toBeInTheDocument();
  });

  it("renders display name and description", () => {
    render(<PokemonDetailHero {...baseProps} />);

    expect(
      screen.getByRole("heading", { name: /pikachu/i }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Electric mouse Pokémon."),
    ).toBeInTheDocument();
  });

  it("renders PokemonCry component with correct prop", () => {
    render(<PokemonDetailHero {...baseProps} />);

    expect(screen.getByTestId("pokemon-cry")).toHaveTextContent(
      baseProps.cry,
    );
  });
});