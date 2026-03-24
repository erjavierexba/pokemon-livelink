import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import PokemonAbilities from "./PokemonAbilities";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) =>
      ({
        "PokemonDetail.abilities": "Abilities",
      })[key] ?? key,
  }),
}));

describe("PokemonAbilities", () => {
  const abilities = [
    {
      name: "Overgrow",
      description: "Boosts grass-type moves in a pinch.",
    },
    {
      name: "Chlorophyll",
      description: "Boosts Speed in sunshine.",
    },
  ];

  it("renders the title", () => {
    render(<PokemonAbilities abilities={abilities} />);

    expect(
      screen.getByRole("heading", { name: /abilities/i }),
    ).toBeInTheDocument();
  });

  it("renders all abilities", () => {
    render(<PokemonAbilities abilities={abilities} />);

    abilities.forEach((ability) => {
      expect(screen.getByText(ability.name)).toBeInTheDocument();
      expect(screen.getByText(ability.description)).toBeInTheDocument();
    });
  });

  it("renders the correct number of list items", () => {
    render(<PokemonAbilities abilities={abilities} />);

    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(abilities.length);
  });

  it("renders empty list when no abilities", () => {
    render(<PokemonAbilities abilities={[]} />);

    const items = screen.queryAllByRole("listitem");
    expect(items).toHaveLength(0);
  });
});