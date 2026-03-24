import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import PokemonSkillDetail from "./PokemonSkillDetail";
import type { JSX } from "react";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) => {
      const translations: Record<string, string> = {
        "PokemonSkills.detailTitle": "Skill detail",
        "PokemonSkills.selectSkill": "Select a skill",
        "PokemonSkills.noDescription": "No description available",
      };

      if (key === "PokemonSkills.skillId") {
        return `ID: ${options?.id}`;
      }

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
  }: {
    children: React.ReactNode;
    className?: string;
  }) => <p className={className}>{children}</p>,
}));

describe("PokemonSkillDetail", () => {
  it("renders the section title", () => {
    render(<PokemonSkillDetail skill={null} />);

    expect(screen.getByText("Skill detail")).toBeInTheDocument();
  });

  it("shows empty state when no skill is selected", () => {
    render(<PokemonSkillDetail skill={null} />);

    expect(screen.getByText("Select a skill")).toBeInTheDocument();
  });

  it("renders skill name, id and description when skill is provided", () => {
    render(
      <PokemonSkillDetail
        skill={{
          id: 65,
          name: "Overgrow",
          displayName: "Overgrow",
          description: "Boosts grass-type moves in a pinch.",
        }}
      />,
    );

    expect(screen.getByText("Overgrow")).toBeInTheDocument();
    expect(screen.getByText("ID: 65")).toBeInTheDocument();
    expect(
      screen.getByText("Boosts grass-type moves in a pinch."),
    ).toBeInTheDocument();
  });

  it("renders fallback text when skill description is empty", () => {
    render(
      <PokemonSkillDetail
        skill={{
          id: 66,
          displayName: "Blaze",
          name: "Blaze",
          description: "",
        }}
      />,
    );

    expect(screen.getByText("Blaze")).toBeInTheDocument();
    expect(screen.getByText("ID: 66")).toBeInTheDocument();
    expect(screen.getByText("No description available")).toBeInTheDocument();
  });

  it("does not show empty state when skill is provided", () => {
    render(
      <PokemonSkillDetail
        skill={{
          id: 67,
          displayName: "Torrent",
          name: "Torrent",
          description: "Boosts water-type moves in a pinch.",
        }}
      />,
    );

    expect(screen.queryByText("Select a skill")).not.toBeInTheDocument();
  });
});