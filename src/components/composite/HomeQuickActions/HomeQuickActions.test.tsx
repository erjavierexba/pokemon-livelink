import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi } from "vitest";
import HomeQuickActions from "./HomeQuickActions";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) =>
      ({
        "Header.pokemon": "Pokemon",
        "Header.types": "Types",
        "Header.skills": "Skills",
        "Header.settings": "Settings",
      })[key] ?? key,
  }),
}));

describe("HomeQuickActions", () => {
  it("renders the 4 quick action links", () => {
    render(
      <MemoryRouter>
        <HomeQuickActions />
      </MemoryRouter>,
    );

    expect(screen.getByRole("link", { name: /pokemon/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /types/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /skills/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /settings/i })).toBeInTheDocument();
  });

  it("renders links with the expected routes", () => {
    render(
      <MemoryRouter>
        <HomeQuickActions />
      </MemoryRouter>,
    );

    expect(screen.getByRole("link", { name: /pokemon/i })).toHaveAttribute(
      "href",
      "/pokemon-list",
    );
    expect(screen.getByRole("link", { name: /types/i })).toHaveAttribute(
      "href",
      "/types",
    );
    expect(screen.getByRole("link", { name: /skills/i })).toHaveAttribute(
      "href",
      "/skills",
    );
    expect(screen.getByRole("link", { name: /settings/i })).toHaveAttribute(
      "href",
      "/settings",
    );
  });

  it("renders the action images", () => {
    render(
      <MemoryRouter>
        <HomeQuickActions />
      </MemoryRouter>,
    );

    expect(screen.getByAltText("Pokemon")).toBeInTheDocument();
    expect(screen.getByAltText("Types")).toBeInTheDocument();
    expect(screen.getByAltText("Skills")).toBeInTheDocument();
    expect(screen.getByAltText("Settings")).toBeInTheDocument();
  });
});