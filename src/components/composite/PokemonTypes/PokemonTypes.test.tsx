import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import PokemonTypes from "./PokemonTypes";
import type { JSX } from "react";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, fallback?: string) => {
      const translations: Record<string, string> = {
        "PokemonDetail.types": "Types",
        "PokemonTypes.type.fire": "Fire",
        "PokemonTypes.type.water": "Water",
        "PokemonTypes.type.electric": "Electric",
        "PokemonTypes.type.grass": "Grass",
      };

      return translations[key] ?? fallback ?? key;
    },
  }),
}));

vi.mock("../../unit/TextComponents/AppHeader", () => ({
  default: ({
    children,
    level,
    className,
  }: {
    children: React.ReactNode;
    level: number;
    className?: string;
  }) => {
    const Tag = `h${level}` as keyof JSX.IntrinsicElements;
    return <Tag className={className}>{children}</Tag>;
  },
}));

vi.mock("../../unit/TextComponents/AppText", () => ({
  default: ({
    children,
    className,
    bold,
  }: {
    children: React.ReactNode;
    className?: string;
    bold?: boolean;
  }) => (
    <p className={className} data-bold={bold ? "true" : "false"}>
      {children}
    </p>
  ),
}));

describe("PokemonTypes", () => {
  it("renders the section title", () => {
    render(<PokemonTypes types={[]} />);

    expect(screen.getByText("Types")).toBeInTheDocument();
  });

  it("renders all provided types", () => {
    render(<PokemonTypes types={["fire", "water", "electric"]} />);

    expect(screen.getByText("Fire")).toBeInTheDocument();
    expect(screen.getByText("Water")).toBeInTheDocument();
    expect(screen.getByText("Electric")).toBeInTheDocument();
  });

  it("applies the correct class name for each type", () => {
    render(<PokemonTypes types={["fire", "water"]} />);

    expect(screen.getByText("Fire")).toHaveClass(
      "pokemon-types__badge",
      "pokemon-types__badge--fire",
    );
    expect(screen.getByText("Water")).toHaveClass(
      "pokemon-types__badge",
      "pokemon-types__badge--water",
    );
  });

  it("normalizes uppercase type names", () => {
    render(<PokemonTypes types={["FIRE", "WATER"]} />);

    expect(screen.getByText("Fire")).toHaveClass(
      "pokemon-types__badge--fire",
    );
    expect(screen.getByText("Water")).toHaveClass(
      "pokemon-types__badge--water",
    );
  });

  it("passes bold=true to each type badge", () => {
    render(<PokemonTypes types={["grass"]} />);

    expect(screen.getByText("Grass")).toHaveAttribute("data-bold", "true");
  });

  it("uses the normalized type as fallback when translation does not exist", () => {
    render(<PokemonTypes types={["shadow"]} />);

    expect(screen.getByText("shadow")).toBeInTheDocument();
    expect(screen.getByText("shadow")).toHaveClass(
      "pokemon-types__badge--shadow",
    );
  });

  it("renders no badges when types array is empty", () => {
    const { container } = render(<PokemonTypes types={[]} />);

    expect(container.querySelectorAll(".pokemon-types__badge")).toHaveLength(0);
  });
});