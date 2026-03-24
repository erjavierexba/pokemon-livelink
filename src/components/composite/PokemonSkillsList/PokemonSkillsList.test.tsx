import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import PokemonSkillsList from "./PokemonSkillsList";
import type { JSX } from "react";

const mockOnSelectSkill = vi.fn();

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) => {
      const translations: Record<string, string> = {
        "PokemonSkills.listTitle": "Skills list",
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

describe("PokemonSkillsList", () => {
  const skills = [
    {
      id: 65,
      displayName: "Overgrow",
      name: "Overgrow",
      description: "Boosts grass-type moves in a pinch.",
    },
    {
      id: 66,
      displayName: "Blaze",
      name: "Overgrow",
      description: "Boosts fire-type moves in a pinch.",
    },
    {
      id: 67,
      displayName: "Torrent",
      name: "Overgrow",
      description: "Boosts water-type moves in a pinch.",
    },
  ];

  it("renders the list title", () => {
    render(
      <PokemonSkillsList
        skills={skills}
        selectedSkillId={null}
        onSelectSkill={mockOnSelectSkill}
      />,
    );

    expect(screen.getByText("Skills list")).toBeInTheDocument();
  });

  it("renders all skills with their ids", () => {
    render(
      <PokemonSkillsList
        skills={skills}
        selectedSkillId={null}
        onSelectSkill={mockOnSelectSkill}
      />,
    );

    expect(screen.getByText("Overgrow")).toBeInTheDocument();
    expect(screen.getByText("Blaze")).toBeInTheDocument();
    expect(screen.getByText("Torrent")).toBeInTheDocument();

    expect(screen.getByText("ID: 65")).toBeInTheDocument();
    expect(screen.getByText("ID: 66")).toBeInTheDocument();
    expect(screen.getByText("ID: 67")).toBeInTheDocument();
  });

  it("calls onSelectSkill with the clicked skill id", () => {
    render(
      <PokemonSkillsList
        skills={skills}
        selectedSkillId={null}
        onSelectSkill={mockOnSelectSkill}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /blaze/i }));

    expect(mockOnSelectSkill).toHaveBeenCalledTimes(1);
    expect(mockOnSelectSkill).toHaveBeenCalledWith(66);
  });

  it("sets aria-pressed=true only for the selected skill", () => {
    render(
      <PokemonSkillsList
        skills={skills}
        selectedSkillId={66}
        onSelectSkill={mockOnSelectSkill}
      />,
    );

    expect(screen.getByRole("button", { name: /overgrow/i })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(screen.getByRole("button", { name: /blaze/i })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: /torrent/i })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("applies selected class to the selected skill button", () => {
    render(
      <PokemonSkillsList
        skills={skills}
        selectedSkillId={66}
        onSelectSkill={mockOnSelectSkill}
      />,
    );

    const selectedButton = screen.getByRole("button", { name: /blaze/i });
    const nonSelectedButton = screen.getByRole("button", { name: /overgrow/i });

    expect(selectedButton).toHaveClass("pokemon-skills-list__button");
    expect(selectedButton).toHaveClass("pokemon-skills-list__button--selected");
    expect(nonSelectedButton).toHaveClass("pokemon-skills-list__button");
    expect(nonSelectedButton).not.toHaveClass(
      "pokemon-skills-list__button--selected",
    );
  });

  it("renders no skill buttons when the skills array is empty", () => {
    render(
      <PokemonSkillsList
        skills={[]}
        selectedSkillId={null}
        onSelectSkill={mockOnSelectSkill}
      />,
    );

    expect(screen.getByText("Skills list")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});