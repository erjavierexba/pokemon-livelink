import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import PokemonStats from "./PokemonStats";
import type { JSX } from "react";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        "PokemonDetail.stats": "Stats",
        hp: "HP",
        attack: "Attack",
        defense: "Defense",
        speed: "Speed",
        "special-attack": "Special Attack",
      };

      return translations[key] ?? key;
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

describe("PokemonStats", () => {
  it("renders the section title", () => {
    render(<PokemonStats stats={[]} />);

    expect(screen.getByText("Stats")).toBeInTheDocument();
  });

  it("renders all stat names and values", () => {
    render(
      <PokemonStats
        stats={[
          { name: "hp", value: 45 },
          { name: "attack", value: 49 },
          { name: "defense", value: 65 },
        ]}
      />,
    );

    expect(screen.getByText("HP")).toBeInTheDocument();
    expect(screen.getByText("Attack")).toBeInTheDocument();
    expect(screen.getByText("Defense")).toBeInTheDocument();

    expect(screen.getByText("45")).toBeInTheDocument();
    expect(screen.getByText("49")).toBeInTheDocument();
    expect(screen.getByText("65")).toBeInTheDocument();
  });

  it("renders one fill bar per stat", () => {
    const { container } = render(
      <PokemonStats
        stats={[
          { name: "hp", value: 45 },
          { name: "attack", value: 49 },
          { name: "defense", value: 65 },
        ]}
      />,
    );

    const fills = container.querySelectorAll(".pokemon-stats__fill");
    expect(fills).toHaveLength(3);
  });

  it("sets the correct width percentage for a stat", () => {
    const { container } = render(
      <PokemonStats
        stats={[{ name: "hp", value: 127.5 }]}
      />,
    );

    const fill = container.querySelector(".pokemon-stats__fill");
    expect(fill).toHaveStyle({
      "--stat-width": "50%",
    });
  });

  it("caps the width percentage at 100%", () => {
    const { container } = render(
      <PokemonStats
        stats={[{ name: "hp", value: 300 }]}
      />,
    );

    const fill = container.querySelector(".pokemon-stats__fill");
    expect(fill).toHaveStyle({
      "--stat-width": "100%",
    });
  });

  it("uses the dark red color for stats below 50", () => {
    const { container } = render(
      <PokemonStats
        stats={[{ name: "hp", value: 40 }]}
      />,
    );

    const fill = container.querySelector(".pokemon-stats__fill");
    expect(fill).toHaveStyle({
      "--stat-color": "#7f1d1d",
    });
  });

  it("uses the orange color for stats from 50 to 79", () => {
    const { container } = render(
      <PokemonStats
        stats={[{ name: "attack", value: 70 }]}
      />,
    );

    const fill = container.querySelector(".pokemon-stats__fill");
    expect(fill).toHaveStyle({
      "--stat-color": "#b45309",
    });
  });

  it("uses the yellow color for stats from 80 to 109", () => {
    const { container } = render(
      <PokemonStats
        stats={[{ name: "defense", value: 100 }]}
      />,
    );

    const fill = container.querySelector(".pokemon-stats__fill");
    expect(fill).toHaveStyle({
      "--stat-color": "#ca8a04",
    });
  });

  it("uses the light green color for stats from 110 to 139", () => {
    const { container } = render(
      <PokemonStats
        stats={[{ name: "speed", value: 120 }]}
      />,
    );

    const fill = container.querySelector(".pokemon-stats__fill");
    expect(fill).toHaveStyle({
      "--stat-color": "#65a30d",
    });
  });

  it("uses the green color for stats of 140 or more", () => {
    const { container } = render(
      <PokemonStats
        stats={[{ name: "special-attack", value: 150 }]}
      />,
    );

    const fill = container.querySelector(".pokemon-stats__fill");
    expect(fill).toHaveStyle({
      "--stat-color": "#15803d",
    });
  });

  it("renders no stat rows when stats array is empty", () => {
    const { container } = render(<PokemonStats stats={[]} />);

    const rows = container.querySelectorAll(".pokemon-stats__row");
    expect(rows).toHaveLength(0);
  });
});